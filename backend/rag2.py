# """
# Simple RAG Pipeline - single file ya poora folder dono chalega.

# Install (PowerShell ya terminal mein ek line mein):
#     pip install langchain langchain-community langchain-google-genai langchain-chroma langchain-text-splitters chromadb pypdf docx2txt

# API key (Google AI Studio se lo: https://aistudio.google.com/apikey):
#     PowerShell : $env:GOOGLE_API_KEY="your-key"
#     Linux/Mac  : export GOOGLE_API_KEY="your-key"

# Run:
#     python rag2.py                               # default: data/ folder
#     python rag2.py --path data/report.pdf        # single document
#     python rag2.py --path data/ --rebuild        # naye docs add kiye? DB dobara banao
# """

import argparse
import os
import shutil
from pathlib import Path

from langchain_chroma import Chroma
from langchain_community.document_loaders import Docx2txtLoader, PyPDFLoader, TextLoader
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter

DB_DIR = "chroma_db"
CHUNK_SIZE = 800
CHUNK_OVERLAP = 100
TOP_K = 4

# Model name na mile (404/not found) to Google AI Studio mein current naam check karo.
CHAT_MODEL = "gemini-2.5-flash"
EMBED_MODEL = "gemini-embedding-001"

# File type -> loader. Naya format chahiye to bas yahan ek line add karo.
# Note: sirf .docx support hai (purana .doc nahi; use Word mein "Save as .docx" karo).
LOADERS = {
    ".pdf": PyPDFLoader,
    ".txt": TextLoader,
    ".md": TextLoader,
    ".docx": Docx2txtLoader,
}


# ---------- Step 1: Load ----------
def load_documents(path: str):
    p = Path(path)
    # Single file ho to wahi, folder ho to andar ki saari supported files
    files = [p] if p.is_file() else [f for f in p.rglob("*") if f.suffix.lower() in LOADERS]

    if not files:
        raise ValueError(f"'{path}' mein koi supported file nahi mili: {list(LOADERS)}")

    docs = []
    for f in files:
        loader = LOADERS[f.suffix.lower()]
        docs.extend(loader(str(f)).load())  # metadata mein 'source' (aur PDF mein 'page') auto aata hai
    print(f"Loaded {len(files)} file(s), {len(docs)} page/section(s)")
    return docs


# ---------- Step 2: Chunk ----------
def split_documents(docs):
    splitter = RecursiveCharacterTextSplitter(chunk_size=CHUNK_SIZE, chunk_overlap=CHUNK_OVERLAP)
    chunks = splitter.split_documents(docs)
    print(f"Created {len(chunks)} chunks")
    return chunks


# ---------- Step 3: Embed + Store ----------
def get_vectordb(path: str, rebuild: bool = False):
    embeddings = GoogleGenerativeAIEmbeddings(model=EMBED_MODEL)

    if rebuild and os.path.exists(DB_DIR):
        shutil.rmtree(DB_DIR)

    # DB pehle se hai to sirf load karo (dobara embed karne ki zaroorat nahi)
    if os.path.exists(DB_DIR):
        print("Existing vector DB load kar raha hu...")
        return Chroma(persist_directory=DB_DIR, embedding_function=embeddings)

    chunks = split_documents(load_documents(path))
    return Chroma.from_documents(chunks, embeddings, persist_directory=DB_DIR)


# ---------- Step 4 + 5: Retrieve + Generate ----------
PROMPT = """Sirf neeche diye gaye context se answer do.
Agar answer context mein nahi hai to bolo: "Mujhe nahi pata".

Context:
{context}

Question: {question}"""


def ask(question: str, retriever, llm):
    docs = retriever.invoke(question)
    context = "\n\n".join(d.page_content for d in docs)
    answer = llm.invoke(PROMPT.format(context=context, question=question)).content

    sources = sorted({f"{Path(d.metadata.get('source', '?')).name} (page {d.metadata.get('page', '-')})" for d in docs})
    return answer, sources


# ---------- Main ----------
def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--path", default="data/", help="File ya folder ka path (default: data/)")
    parser.add_argument("--rebuild", action="store_true", help="Vector DB dobara banao")
    args = parser.parse_args()

    vectordb = get_vectordb(args.path, args.rebuild)
    retriever = vectordb.as_retriever(search_kwargs={"k": TOP_K})
    llm = ChatGoogleGenerativeAI(model=CHAT_MODEL, temperature=0)

    print("\nRAG ready! Question poocho (exit ke liye 'q' likho)\n")
    while True:
        q = input("You: ").strip()
        if q.lower() in {"q", "quit", "exit"}:
            break
        if not q:
            continue
        answer, sources = ask(q, retriever, llm)
        print(f"\nAnswer: {answer}")
        print(f"Sources: {', '.join(sources)}\n")


if __name__ == "__main__":
    main()
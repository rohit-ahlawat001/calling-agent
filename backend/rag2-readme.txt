"""
RAG-README: khud se RAG pipeline likhna seekho
===============================================

Is file ko READ karo, phir har STEP ke TODO ko khud code karo.
Atak jao to HINT dekho. Phir bhi na bane to SOLUTION (commented) dekho.

RAG ka poora flow (ye 1 line yaad rakho):

    Load -> Chunk -> Embed -> Store -> Retrieve -> Prompt -> Answer

Kyun chahiye RAG?
  LLM ko tumhare private documents ka pata nahi hota. Poora document prompt mein
  daal nahi sakte (limit + cost). To hum sirf RELEVANT tukde dhoondh ke LLM ko dete hain.

Setup:
    pip install langchain langchain-community langchain-google-genai langchain-chroma langchain-text-splitters chromadb pypdf docx2txt

    API key: https://aistudio.google.com/apikey se lo, phir:
        PowerShell : $env:GOOGLE_API_KEY="your-key"
        Linux/Mac  : export GOOGLE_API_KEY="your-key"

    Yaad rakho: ChatGoogleGenerativeAI / GoogleGenerativeAIEmbeddings pip packages
    nahi, CLASSES hain. Inka package ek hi hai: langchain-google-genai

Tip: Har step ke baad print() karke output dekho. Samajh wahin se aati hai.
"""

# =====================================================================
# STEP 1: DOCUMENT LOAD KARO
# =====================================================================
# Concept:
#   PDF/TXT ko Python mein "Document" objects mein badalna padta hai.
#   Har Document mein 2 cheezein hoti hain:
#       .page_content -> asli text
#       .metadata     -> {"source": "file.pdf", "page": 0}  (source track karne ke kaam aata hai)
#
# TODO 1a: Single PDF load karo -> variable `docs` mein
# TODO 1b: Poora folder load karo (multiple PDFs)
#
# HINT:
#   - from langchain_community.document_loaders import PyPDFLoader, DirectoryLoader
#   - PyPDFLoader("path.pdf").load()
#   - DirectoryLoader("folder/", glob="*.pdf", loader_cls=PyPDFLoader).load()
#
# CHECK: print(len(docs)); print(docs[0].page_content[:200]); print(docs[0].metadata)

# --- tumhara code yahan likho ---


# SOLUTION (pehle khud try karo):
# from langchain_community.document_loaders import PyPDFLoader, DirectoryLoader
# docs = PyPDFLoader("data/report.pdf").load()                                   # single
# docs = DirectoryLoader("data/", glob="*.pdf", loader_cls=PyPDFLoader).load()   # multiple

# ---------------------------------------------------------------------
# STEP 1 (EXTENDED): MIXED FILE TYPES (.txt + .pdf + .docx ek hi folder mein)
# ---------------------------------------------------------------------
# Concept:
#   Har file type ka apna loader hota hai:
#       .pdf  -> PyPDFLoader
#       .txt  -> TextLoader
#       .docx -> Docx2txtLoader
#   DirectoryLoader ek baar mein ek hi loader leta hai, isliye mixed folder ke liye
#   ek chhota dictionary banao: {extension: loader}, phir files par loop chalao.
#   Load hone ke baad sab "Document" ban jate hain, isliye Step 2 se aage
#   pipeline BILKUL same rahegi. Sirf Step 1 badalta hai.
#
# TODO 1c: Folder ki saari .pdf/.txt/.docx files load karke `docs` mein daalo
#
# HINT:
#   - from pathlib import Path
#   - Path("data/").rglob("*")  -> folder ki saari files (subfolders ke saath)
#   - f.suffix.lower()          -> ".pdf", ".txt", ".docx"
#   - loader_class(str(f)).load() -> list of Documents; docs.extend(...) se jodo
#
# GOTCHA:
#   - Sirf .docx chalega, purana .doc nahi (Word mein "Save as .docx" kar lo)
#   - .docx/.txt mein "page" metadata nahi hota, sirf "source" hota hai (normal hai)
#
# CHECK: print(len(docs)); har file type ka ek sample print karke metadata["source"] dekho.

# --- tumhara code yahan likho ---


# SOLUTION:
# from pathlib import Path
# from langchain_community.document_loaders import PyPDFLoader, TextLoader, Docx2txtLoader
#
# LOADERS = {".pdf": PyPDFLoader, ".txt": TextLoader, ".docx": Docx2txtLoader}
#
# docs = []
# for f in Path("data/").rglob("*"):
#     loader_class = LOADERS.get(f.suffix.lower())
#     if loader_class:                      # unsupported files skip ho jayengi
#         docs.extend(loader_class(str(f)).load())
#
# print(len(docs))


# =====================================================================
# STEP 2: CHUNKING (tukde banao)
# =====================================================================
# Concept:
#   Poora page embed karoge to meaning dhundli ho jati hai. Chhote tukde = better search.
#   chunk_size    -> ek tukde ka size (characters mein)
#   chunk_overlap -> do tukdon ke beech common hissa, taaki baat beech mein na kate
#
# Rule of thumb: chunk_size 500-1000, overlap 10-15% of chunk_size.
#
# TODO 2: `docs` ko chunks mein todo -> variable `chunks`
#
# HINT:
#   - from langchain_text_splitters import RecursiveCharacterTextSplitter
#   - splitter = RecursiveCharacterTextSplitter(chunk_size=..., chunk_overlap=...)
#   - splitter.split_documents(docs)
#
# EXPERIMENT: chunk_size 200 aur 2000 karke dekho. Kitne chunks bane? Quality kaisi hai?
#
# CHECK: print(len(chunks)); print(chunks[0].page_content)

# --- tumhara code yahan likho ---


# SOLUTION:
# from langchain_text_splitters import RecursiveCharacterTextSplitter
# splitter = RecursiveCharacterTextSplitter(chunk_size=800, chunk_overlap=100)
# chunks = splitter.split_documents(docs)


# =====================================================================
# STEP 3: EMBEDDINGS + VECTOR DB
# =====================================================================
# Concept:
#   Embedding = text ko numbers ki list (vector) mein badalna. Similar meaning
#   wale text ke vectors paas-paas hote hain.
#   Vector DB (Chroma) = in vectors ko store karke "sabse similar" jaldi dhoondhta hai.
#
# TODO 3: chunks ko embed karke Chroma mein store karo -> variable `vectordb`
#         (persist_directory do taaki disk par save ho)
#
# HINT:
#   - from langchain_google_genai import GoogleGenerativeAIEmbeddings
#   - from langchain_chroma import Chroma
#   - embeddings = GoogleGenerativeAIEmbeddings(model="gemini-embedding-001")
#   - Chroma.from_documents(chunks, embeddings, persist_directory="chroma_db")
#
# GALTI SE BACHO: Har run par DB dobara mat banao (paise lagte hain).
#   Pehle check karo folder exist karta hai? Haan to Chroma(persist_directory=..., embedding_function=...) se load karo.
#
# CHECK: print(vectordb.similarity_search("koi sawal", k=2))

# --- tumhara code yahan likho ---


# SOLUTION:
# from langchain_google_genai import GoogleGenerativeAIEmbeddings
# from langchain_chroma import Chroma
# embeddings = GoogleGenerativeAIEmbeddings(model="gemini-embedding-001")
# vectordb = Chroma.from_documents(chunks, embeddings, persist_directory="chroma_db")
#
# # Baad mein load karne ke liye:
# # vectordb = Chroma(persist_directory="chroma_db", embedding_function=embeddings)


# =====================================================================
# STEP 4: RETRIEVER
# =====================================================================
# Concept:
#   Retriever = "question do, relevant chunks lo". k = kitne chunks chahiye.
#   k bahut chhota -> info miss. k bahut bada -> noise + zyada cost. Start: 4.
#
# TODO 4: `retriever` banao (k=4) aur ek question par test karo
#
# HINT: vectordb.as_retriever(search_kwargs={"k": 4}) ; retriever.invoke("question")
#
# CHECK: Retrieved chunks sach mein question se related hain? Nahi hain to Step 2 (chunking) dekho.

# --- tumhara code yahan likho ---


# SOLUTION:
# retriever = vectordb.as_retriever(search_kwargs={"k": 4})
# results = retriever.invoke("Is document ka main topic kya hai?")
# for r in results:
#     print(r.metadata, r.page_content[:150], "\n---")


# =====================================================================
# STEP 5: PROMPT + LLM = ANSWER
# =====================================================================
# Concept:
#   Retrieved chunks ko "context" bana ke prompt mein daalo, aur LLM ko bolo
#   "sirf isi context se answer do". Ye line hallucination rokti hai.
#
# TODO 5: ek function `ask(question)` likho jo:
#   1. retriever se chunks laye
#   2. chunks ka text jod ke context banaye
#   3. prompt bana ke LLM ko de
#   4. answer return kare
#
# HINT:
#   - from langchain_google_genai import ChatGoogleGenerativeAI
#   - llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0)   # temperature=0 -> stable answers
#   - "\n\n".join(d.page_content for d in results)
#   - llm.invoke(prompt).content
#
# CHECK: Document mein jo nahi hai wo poocho. Jawab "Mujhe nahi pata" aana chahiye.

# --- tumhara code yahan likho ---


# SOLUTION:
# from langchain_google_genai import ChatGoogleGenerativeAI
# llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0)
#
# def ask(question):
#     results = retriever.invoke(question)
#     context = "\n\n".join(d.page_content for d in results)
#     prompt = f"""Sirf neeche diye context se answer do.
# Agar answer context mein nahi hai to bolo "Mujhe nahi pata".
#
# Context:
# {context}
#
# Question: {question}"""
#     return llm.invoke(prompt).content
#
# print(ask("Is document ka main topic kya hai?"))


# =====================================================================
# STEP 6 (BONUS): SOURCE DIKHAO
# =====================================================================
# Concept: Multiple documents mein pata hona chahiye answer KAHAN se aaya.
#
# TODO 6: `ask` ko aisa banao ki answer ke saath source file + page bhi return ho.
#
# HINT: d.metadata["source"], d.metadata.get("page")

# --- tumhara code yahan likho ---


# SOLUTION (ask ke andar add karo):
# sources = {(d.metadata.get("source"), d.metadata.get("page")) for d in results}
# return answer, sources


# =====================================================================
# DEBUGGING CHEAT SHEET
# =====================================================================
# Problem                              -> Pehle yahan dekho
# -----------------------------------------------------------------
# Answer galat / irrelevant            -> Step 4: retrieved chunks print karo
# Chunks irrelevant                    -> Step 2: chunk_size/overlap badlo
# LLM apni taraf se bol raha hai       -> Step 5: prompt mein "sirf context se" likha?
# Naye docs ka answer nahi aa raha     -> Purana chroma_db delete karke dobara banao
# Embedding model badla (OpenAI->Gemini)-> chroma_db delete karna ZAROORI (dimension alag hota hai)
# Model not found (404) error          -> AI Studio mein current Gemini model naam check karo
# Har run par bahut time/paise lag rahe-> Step 3: DB persist + load karo
#
# =====================================================================
# NEXT LEVEL (jab upar ka sab kaam kare, usse pehle nahi)
# =====================================================================
# 1. 10-15 test questions banao aur answers manually verify karo
# 2. Metadata filter (sirf ek specific file mein search)
# 3. Hybrid search (keyword + vector)
# 4. Reranking
# =====================================================================

# =====================================================================
# UPDATE: rag2.py CLI FIX (bottom mein latest changes)
# =====================================================================
# Bug fix:
#   rag2.py ka CLI pehle galat positional argument declare karta tha:
#       parser.add_argument("data/", required=True, ...)
#   Isse --path option ko parser samajh nahi raha tha aur args.path attribute nahi milta tha.
#
# Ab sahi option syntax ye hai:
#       python rag2.py --path data/report.pdf
#       python rag2.py --path data/
#       python rag2.py --path data/ --rebuild
#
# Rebuild option:
#   --rebuild purani chroma_db folder ko delete karke documents ko dobara load,
#   chunk, embed aur store karta hai.
#
# Code changes:
#   - argparse mein "data/" ki jagah "--path" option add kiya gaya.
#   - --path ko required=True mark kiya gaya.
#   - rag2.py ke run examples mein rag.py ki jagah rag2.py filename use ki gayi.

# UPDATE: `python rag2.py` bina arguments ke chalana
#   --path ab optional hai. Agar path nahi diya, rag2.py `data/` folder use karega:
#       python rag2.py
#   Custom file/folder ke liye --path ab bhi de sakte ho:
#       python rag2.py --path data/report.pdf
#   Isliye ab `--path is required` wala error nahi aayega. `data/` folder current
#   working directory ke relative hai; command backend folder se chalayein, ya
#   apne current directory ke hisaab se `--path` explicitly dein.
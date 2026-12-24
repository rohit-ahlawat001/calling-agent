from pathlib import Path
from dotenv import load_dotenv
from google import genai
from markitdown import MarkItDown

folder = Path(__file__).parent
load_dotenv(folder / ".env")   # load the key before creating the client
client = genai.Client()

# Step 1: Load
def load_document(file):
    return MarkItDown().convert(str(file)).text_content

# Step 2: Chunk
def chunk_text(text):
    prompt = f"Put ### between different topics. Don't change the text.\n\n{text}"
    result = client.interactions.create(model="gemini-3.8-flash", input=prompt)
    return result.output_text.split("###")

# Run
for file in (folder / "data").iterdir():
    if file.suffix.lower() in {".pdf", ".txt"}:
        for chunk in chunk_text(load_document(file)):
            print(chunk.strip())
            print("-" * 40)
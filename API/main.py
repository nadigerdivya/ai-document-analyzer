from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from openai import OpenAI  # Correct import for openai>=1.0.0
import fitz  # PyMuPDF
import docx
import io
import os
import tiktoken
from typing import List
import numpy as np
from pydantic import BaseModel

class ChatRequest(BaseModel):
    question: str

DOCUMENT_CHUNKS = []  # [{ "text": str, "embedding": List[float] }]

# Load environment variables
load_dotenv()

# Initialize OpenAI client
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# Initialize FastAPI app
app = FastAPI()

# Add CORS middleware to allow frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Replace with your frontend host if deployed
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Helper to truncate text to token limits
def truncate_to_gpt_limit(text, max_tokens=16000, model="gpt-3.5-turbo"):
    encoding = tiktoken.encoding_for_model(model)
    tokens = encoding.encode(text)
    if len(tokens) > max_tokens:
        tokens = tokens[:max_tokens]
    return encoding.decode(tokens)


def chunk_text(text, chunk_size=800, overlap=100):
    chunks = []
    start = 0
    while start < len(text):
        end = start + chunk_size
        chunks.append(text[start:end])
        start += chunk_size - overlap
    return chunks


def cosine_similarity(a, b):
    a = np.array(a)
    b = np.array(b)
    return np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))


@app.post("/upload/")
async def upload_file(file: UploadFile = File(...)):
    contents = await file.read()
    text = ""

    # Extract text based on file type
    if file.content_type == "text/csv":
        try:
            text = contents.decode("utf-8")
        except UnicodeDecodeError:
            raise HTTPException(status_code=400, detail="CSV decoding failed.")

    elif file.content_type == "application/pdf":
        try:
            with fitz.open(stream=contents, filetype="pdf") as doc:
                for page in doc:
                    text += page.get_text()
        except Exception:
            raise HTTPException(status_code=400, detail="Failed to process PDF.")

    elif (
        file.content_type == "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        or file.filename.endswith(".docx")
    ):
        try:
            doc = docx.Document(io.BytesIO(contents))
            text = "\n".join([p.text for p in doc.paragraphs])
        except Exception:
            raise HTTPException(status_code=400, detail="Failed to process DOCX file.")
    else:
        raise HTTPException(status_code=400, detail="Unsupported file type.")

    if not text.strip():
        raise HTTPException(status_code=400, detail="No readable text found in file.")

    # Truncate if needed
    text = truncate_to_gpt_limit(text)

    # ---- Create embeddings for chatbot ----
    DOCUMENT_CHUNKS.clear()

    chunks = chunk_text(text)

    embedding_response = client.embeddings.create(
        model="text-embedding-3-small",
        input=chunks
    )

    for chunk, emb in zip(chunks, embedding_response.data):
        DOCUMENT_CHUNKS.append({
            "text": chunk,
            "embedding": emb.embedding
        })

    # ---- Generate summary ----
    try:
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {
                    "role": "system",
                    "content": "You are a helpful assistant that summarizes documents."
                },
                {
                    "role": "user",
                    "content": f"Summarize this document:\n\n{text[:4000]}"
                },
            ],
            temperature=0.7,
        )

        summary = response.choices[0].message.content.strip()

        return {
            "summary": summary,
            "chunksIndexed": len(DOCUMENT_CHUNKS)
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"OpenAI call failed: {str(e)}")

@app.post("/chat/")
async def chat_with_document(req: ChatRequest):
    question = req.question
    if not DOCUMENT_CHUNKS:
        raise HTTPException(status_code=400, detail="No document uploaded yet.")

    # Create embedding for question
    q_embedding = client.embeddings.create(
        model="text-embedding-3-small",
        input=question
    ).data[0].embedding

    # Find top 3 relevant chunks
    scored_chunks = [
        {
            "text": chunk["text"],
            "score": cosine_similarity(chunk["embedding"], q_embedding)
        }
        for chunk in DOCUMENT_CHUNKS
    ]

    top_chunks = sorted(scored_chunks, key=lambda x: x["score"], reverse=True)[:3]

    context = "\n\n".join([c["text"] for c in top_chunks])

    # Ask GPT using retrieved context
    response = client.chat.completions.create(
        model="gpt-3.5-turbo",
        messages=[
            {
                "role": "system",
                "content": "Answer the question using ONLY the document context below."
            },
            {
                "role": "system",
                "content": context
            },
            {
                "role": "user",
                "content": question
            }
        ],
        temperature=0.2
    )

    return {
        "answer": response.choices[0].message.content.strip()
    }

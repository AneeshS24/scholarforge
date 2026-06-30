import io
import uuid

import docx
import pypdf

from config import EMBED_MODEL, get_chroma_collection, get_ollama_client

CHUNK_SIZE = 1000
CHUNK_OVERLAP = 200
EMBED_BATCH_SIZE = 100


# --- Parsing ---

def _parse_pdf(content: bytes) -> str:
    reader = pypdf.PdfReader(io.BytesIO(content))
    return "\n".join(page.extract_text() or "" for page in reader.pages)


def _parse_docx(content: bytes) -> str:
    doc = docx.Document(io.BytesIO(content))
    return "\n".join(p.text for p in doc.paragraphs)


def _parse_txt(content: bytes) -> str:
    return content.decode("utf-8", errors="ignore")


def parse_document(content: bytes, filename: str) -> str:
    name = filename.lower()
    if name.endswith(".pdf"):
        return _parse_pdf(content)
    if name.endswith(".docx"):
        return _parse_docx(content)
    return _parse_txt(content)


# --- Chunking ---

def chunk_text(text: str) -> list[str]:
    chunks: list[str] = []
    start = 0
    while start < len(text):
        end = min(start + CHUNK_SIZE, len(text))
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)
        start += CHUNK_SIZE - CHUNK_OVERLAP
    return chunks


# --- Embedding ---

def embed_texts(texts: list[str]) -> list[list[float]]:
    client = get_ollama_client()
    embeddings: list[list[float]] = []
    for i in range(0, len(texts), EMBED_BATCH_SIZE):
        batch = texts[i : i + EMBED_BATCH_SIZE]
        response = client.embeddings.create(model=EMBED_MODEL, input=batch)
        embeddings.extend(item.embedding for item in response.data)
    return embeddings


# --- Public API ---

def ingest_document(
    content: bytes,
    filename: str,
    user_id: str,
    doc_id: str | None = None,
) -> dict:
    doc_id = doc_id or str(uuid.uuid4())

    text = parse_document(content, filename)
    chunks = chunk_text(text)
    if not chunks:
        raise ValueError("No text could be extracted from this document.")

    embeddings = embed_texts(chunks)

    collection = get_chroma_collection()
    collection.add(
        ids=[f"{doc_id}_{i}" for i in range(len(chunks))],
        embeddings=embeddings,
        documents=chunks,
        metadatas=[
            {
                "user_id": user_id,
                "doc_id": doc_id,
                "filename": filename,
                "chunk_index": i,
            }
            for i in range(len(chunks))
        ],
    )

    return {"doc_id": doc_id, "chunks_stored": len(chunks)}


def delete_document(doc_id: str, user_id: str) -> None:
    collection = get_chroma_collection()
    results = collection.get(
        where={"$and": [{"doc_id": doc_id}, {"user_id": user_id}]}
    )
    if results["ids"]:
        collection.delete(ids=results["ids"])

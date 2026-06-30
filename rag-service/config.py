import os
from functools import lru_cache

import chromadb
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

OLLAMA_BASE_URL = os.environ.get("OLLAMA_BASE_URL", "http://localhost:11434/v1")
EMBED_MODEL = os.environ.get("OLLAMA_EMBED_MODEL", "nomic-embed-text")
CHAT_MODEL = os.environ.get("OLLAMA_CHAT_MODEL", "llama3.2")

_collection = None


@lru_cache(maxsize=1)
def get_ollama_client() -> OpenAI:
    return OpenAI(base_url=OLLAMA_BASE_URL, api_key="ollama")


def get_chroma_collection() -> chromadb.Collection:
    global _collection
    if _collection is None:
        client = chromadb.PersistentClient(
            path=os.environ.get("CHROMA_PATH", "./chroma_data")
        )
        _collection = client.get_or_create_collection(
            name="scholarforge",
            metadata={"hnsw:space": "cosine"},
        )
    return _collection

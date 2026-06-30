from config import CHAT_MODEL, EMBED_MODEL, get_chroma_collection, get_ollama_client

SYSTEM_PROMPT = (
    "You are ScholarForge, an AI academic assistant. "
    "Answer the user's question using ONLY the provided context from their study materials. "
    "Always cite sources inline as [Source: filename, chunk N]. "
    "If the context does not contain enough information, say so clearly."
)


def _embed_query(query: str) -> list[float]:
    client = get_ollama_client()
    response = client.embeddings.create(model=EMBED_MODEL, input=[query])
    return response.data[0].embedding


def retrieve_chunks(
    query: str,
    user_id: str,
    doc_ids: list[str] | None,
    top_k: int,
) -> list[dict]:
    query_embedding = _embed_query(query)
    collection = get_chroma_collection()

    where: dict = {"user_id": user_id}
    if doc_ids:
        where = {"$and": [{"user_id": user_id}, {"doc_id": {"$in": doc_ids}}]}

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=top_k,
        where=where,
        include=["documents", "metadatas", "distances"],
    )

    return [
        {"text": doc, "metadata": meta, "distance": dist}
        for doc, meta, dist in zip(
            results["documents"][0],
            results["metadatas"][0],
            results["distances"][0],
        )
    ]


def _build_context(chunks: list[dict]) -> str:
    parts = []
    for c in chunks:
        meta = c["metadata"]
        parts.append(
            f"[Source: {meta['filename']}, chunk {meta['chunk_index']}]\n{c['text']}"
        )
    return "\n\n---\n\n".join(parts)


def _generate(query: str, context: str) -> str:
    client = get_ollama_client()
    response = client.chat.completions.create(
        model=CHAT_MODEL,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {
                "role": "user",
                "content": f"Context from your study materials:\n\n{context}\n\nQuestion: {query}",
            },
        ],
    )
    return response.choices[0].message.content or ""


def query_rag(
    query: str,
    user_id: str,
    doc_ids: list[str] | None,
    top_k: int,
) -> dict:
    chunks = retrieve_chunks(query, user_id, doc_ids, top_k)

    if not chunks:
        return {
            "answer": "No relevant content found in your documents.",
            "sources": [],
        }

    context = _build_context(chunks)
    answer = _generate(query, context)

    return {
        "answer": answer,
        "sources": [
            {
                "filename": c["metadata"]["filename"],
                "doc_id": c["metadata"]["doc_id"],
                "chunk_index": c["metadata"]["chunk_index"],
            }
            for c in chunks
        ],
    }

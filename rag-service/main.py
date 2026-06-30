from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from pipeline import delete_document, ingest_document
from retrieval import query_rag, retrieve_chunks

app = FastAPI(title="ScholarForge RAG Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt", ".md"}


class RetrieveRequest(BaseModel):
    query: str
    user_id: str
    doc_ids: list[str] | None = None
    top_k: int = 5


class QueryRequest(BaseModel):
    query: str
    user_id: str
    doc_ids: list[str] | None = None
    top_k: int = 5


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/ingest/{user_id}")
async def ingest(
    user_id: str,
    file: UploadFile = File(...),
    doc_id: str | None = Query(default=None),
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Filename is required.")

    ext = "." + file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported file type. Allowed: {', '.join(ALLOWED_EXTENSIONS)}",
        )

    content = await file.read()
    try:
        result = ingest_document(
            content=content,
            filename=file.filename,
            user_id=user_id,
            doc_id=doc_id,
        )
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    return result


@app.post("/retrieve")
def retrieve(req: RetrieveRequest):
    if req.top_k < 1 or req.top_k > 20:
        raise HTTPException(status_code=400, detail="top_k must be between 1 and 20.")
    chunks = retrieve_chunks(req.query, req.user_id, req.doc_ids, req.top_k)
    return {"chunks": chunks}


@app.post("/query")
def query(req: QueryRequest):
    if req.top_k < 1 or req.top_k > 20:
        raise HTTPException(status_code=400, detail="top_k must be between 1 and 20.")
    return query_rag(req.query, req.user_id, req.doc_ids, req.top_k)


@app.delete("/documents/{doc_id}")
def delete(doc_id: str, user_id: str = Query(...)):
    delete_document(doc_id, user_id)
    return {"deleted": doc_id}

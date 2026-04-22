from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

from app.auth import verify_api_key
from app.chroma import get_collection
from app.indexer.embedder import embed_texts

router = APIRouter(tags=["search"], dependencies=[Depends(verify_api_key)])


class SearchRequest(BaseModel):
    query: str
    repo_ids: Optional[list[int]] = None
    top_k: int = 10


class ContextRequest(BaseModel):
    query: str
    repo_ids: Optional[list[int]] = None
    top_k: int = 5
    max_tokens: int = 2000
    format: str = "markdown"


def _build_where(repo_ids: Optional[list[int]]) -> Optional[dict]:
    if not repo_ids:
        return None
    if len(repo_ids) == 1:
        return {"repo_id": str(repo_ids[0])}
    return {"repo_id": {"$in": [str(r) for r in repo_ids]}}


def _do_search(query: str, repo_ids: Optional[list[int]], top_k: int) -> list[dict[str, Any]]:
    collection = get_collection()
    embeddings = embed_texts([query])
    if not embeddings:
        return []

    where = _build_where(repo_ids)
    kwargs: dict[str, Any] = {
        "query_embeddings": embeddings,
        "n_results": top_k,
        "include": ["documents", "metadatas", "distances"],
    }
    if where:
        kwargs["where"] = where

    try:
        results = collection.query(**kwargs)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"ChromaDB query failed: {exc}",
        )

    hits: list[dict[str, Any]] = []
    ids = results.get("ids", [[]])[0]
    docs = results.get("documents", [[]])[0]
    metas = results.get("metadatas", [[]])[0]
    dists = results.get("distances", [[]])[0]

    for chunk_id, doc, meta, dist in zip(ids, docs, metas, dists):
        hits.append(
            {
                "chunk_id": chunk_id,
                "repo_id": int(meta.get("repo_id", 0)),
                "file_path": meta.get("file_path", ""),
                "chunk_type": meta.get("chunk_type", ""),
                "start_line": int(meta.get("start_line", 0)),
                "end_line": int(meta.get("end_line", 0)),
                "content": doc,
                "score": round(1.0 - float(dist), 4),
            }
        )

    return hits


@router.post("/search")
async def search(body: SearchRequest):
    return _do_search(body.query, body.repo_ids, body.top_k)


def _estimate_tokens(text: str) -> int:
    # Rough approximation: 1 token ≈ 4 chars
    return len(text) // 4


def _format_context(hits: list[dict[str, Any]], fmt: str) -> str:
    blocks: list[str] = []
    for i, hit in enumerate(hits, 1):
        header = f"[{i}] {hit['file_path']} (lines {hit['start_line']}-{hit['end_line']}, score={hit['score']})"
        if fmt == "markdown":
            lang = hit.get("chunk_type", "").replace("_definition", "").replace("_declaration", "")
            blocks.append(f"### {header}\n```{lang}\n{hit['content']}\n```")
        else:
            blocks.append(f"--- {header} ---\n{hit['content']}")
    separator = "\n\n" if fmt == "markdown" else "\n\n"
    return separator.join(blocks)


@router.post("/context/build")
async def build_context(body: ContextRequest):
    hits = _do_search(body.query, body.repo_ids, body.top_k)

    # Trim hits to respect max_tokens budget
    kept: list[dict[str, Any]] = []
    token_budget = body.max_tokens
    for hit in hits:
        tokens = _estimate_tokens(hit["content"])
        if token_budget - tokens < 0 and kept:
            break
        kept.append(hit)
        token_budget -= tokens

    context_block = _format_context(kept, body.format)
    return {
        "context": context_block,
        "chunks_used": len(kept),
        "estimated_tokens": body.max_tokens - token_budget,
    }

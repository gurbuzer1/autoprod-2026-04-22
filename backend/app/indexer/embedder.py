from __future__ import annotations

from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from sentence_transformers import SentenceTransformer as _ST

_model: "_ST | None" = None
_MODEL_NAME = "all-MiniLM-L6-v2"


def _get_model() -> "_ST":
    global _model
    if _model is None:
        from sentence_transformers import SentenceTransformer
        _model = SentenceTransformer(_MODEL_NAME)
    return _model


def embed_texts(texts: list[str]) -> list[list[float]]:
    if not texts:
        return []
    model = _get_model()
    embeddings = model.encode(texts, batch_size=32, show_progress_bar=False)
    return [emb.tolist() for emb in embeddings]

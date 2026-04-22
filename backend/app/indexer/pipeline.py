import asyncio
import time
import uuid
from typing import Any

import aiosqlite

from app.chroma import get_collection
from app.indexer.embedder import embed_texts
from app.indexer.parser import parse_file
from app.indexer.scanner import scan_directory


async def run_sync(
    repo_id: int,
    repo_path: str,
    language: str,
    db: aiosqlite.Connection,
) -> dict[str, Any]:
    start = time.monotonic()

    # --- Scan filesystem ---
    scanned = scan_directory(repo_path)
    scanned_map = {f["path"]: f for f in scanned}

    # --- Load existing files from DB ---
    async with db.execute(
        "SELECT path, checksum FROM files WHERE repo_id = ?", (repo_id,)
    ) as cursor:
        existing_rows = await cursor.fetchall()
    existing_map = {row["path"]: row["checksum"] for row in existing_rows}

    collection = get_collection()
    files_indexed = 0
    chunks_total = 0

    # --- Index new / changed files ---
    to_index = [
        f
        for f in scanned
        if f["path"] not in existing_map
        or existing_map[f["path"]] != f["checksum"]
    ]

    for file_info in to_index:
        rel_path = file_info["path"]
        abs_path = file_info["abs_path"]
        file_lang = file_info["language"]

        chunks = await asyncio.get_event_loop().run_in_executor(
            None, parse_file, abs_path, file_lang
        )
        if not chunks:
            continue

        texts = [c["text"] for c in chunks]
        embeddings = await asyncio.get_event_loop().run_in_executor(
            None, embed_texts, texts
        )

        ids = [str(uuid.uuid4()) for _ in chunks]
        metadatas = [
            {
                "repo_id": str(repo_id),
                "file_path": rel_path,
                "language": file_lang,
                "chunk_type": c["chunk_type"],
                "start_line": c["start_line"],
                "end_line": c["end_line"],
            }
            for c in chunks
        ]

        # Remove old chunks for this file before upserting new ones
        existing_ids = collection.get(
            where={"$and": [{"repo_id": str(repo_id)}, {"file_path": rel_path}]},
            include=[],
        )["ids"]
        if existing_ids:
            collection.delete(ids=existing_ids)

        collection.upsert(ids=ids, embeddings=embeddings, documents=texts, metadatas=metadatas)

        # Upsert file record in DB
        await db.execute(
            """
            INSERT INTO files (repo_id, path, language, size_bytes, checksum, indexed_at)
            VALUES (?, ?, ?, ?, ?, datetime('now'))
            ON CONFLICT(repo_id, path) DO UPDATE SET
                language=excluded.language,
                size_bytes=excluded.size_bytes,
                checksum=excluded.checksum,
                indexed_at=excluded.indexed_at
            """,
            (repo_id, rel_path, file_lang, file_info["size_bytes"], file_info["checksum"]),
        )

        files_indexed += 1
        chunks_total += len(chunks)

    # --- Remove deleted files ---
    removed_paths = [p for p in existing_map if p not in scanned_map]
    files_removed = len(removed_paths)

    for rel_path in removed_paths:
        existing_ids = collection.get(
            where={"$and": [{"repo_id": str(repo_id)}, {"file_path": rel_path}]},
            include=[],
        )["ids"]
        if existing_ids:
            collection.delete(ids=existing_ids)
        await db.execute(
            "DELETE FROM files WHERE repo_id = ? AND path = ?", (repo_id, rel_path)
        )

    # --- Update last_synced ---
    await db.execute(
        "UPDATE repos SET last_synced = datetime('now') WHERE id = ?", (repo_id,)
    )
    await db.commit()

    duration = round(time.monotonic() - start, 3)
    return {
        "files_scanned": len(scanned),
        "files_indexed": files_indexed,
        "files_removed": files_removed,
        "chunks_total": chunks_total,
        "duration_seconds": duration,
    }

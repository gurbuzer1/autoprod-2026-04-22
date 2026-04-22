from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

from app.auth import verify_api_key
from app.database import get_db

router = APIRouter(prefix="/repos", tags=["repos"], dependencies=[Depends(verify_api_key)])


class RepoCreate(BaseModel):
    name: str
    path: str
    language: str = "python"


@router.get("")
async def list_repos():
    db = await get_db()
    try:
        async with db.execute("SELECT * FROM repos ORDER BY id") as cursor:
            rows = await cursor.fetchall()
        return [dict(row) for row in rows]
    finally:
        await db.close()


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_repo(body: RepoCreate):
    db = await get_db()
    try:
        try:
            async with db.execute(
                "INSERT INTO repos (name, path, language) VALUES (?, ?, ?) RETURNING *",
                (body.name, body.path, body.language),
            ) as cursor:
                row = await cursor.fetchone()
            await db.commit()
            return dict(row)
        except Exception as exc:
            await db.rollback()
            if "UNIQUE" in str(exc):
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Repo with path '{body.path}' already exists",
                )
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))
    finally:
        await db.close()


@router.get("/{repo_id}")
async def get_repo(repo_id: int):
    db = await get_db()
    try:
        async with db.execute("SELECT * FROM repos WHERE id = ?", (repo_id,)) as cursor:
            row = await cursor.fetchone()
        if row is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Repo not found")
        return dict(row)
    finally:
        await db.close()


@router.delete("/{repo_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_repo(repo_id: int):
    db = await get_db()
    try:
        async with db.execute("SELECT id FROM repos WHERE id = ?", (repo_id,)) as cursor:
            row = await cursor.fetchone()
        if row is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Repo not found")

        # Remove associated chunks from ChromaDB
        try:
            from app.chroma import get_collection
            collection = get_collection()
            ids = collection.get(where={"repo_id": str(repo_id)}, include=[])["ids"]
            if ids:
                collection.delete(ids=ids)
        except Exception:
            pass

        await db.execute("DELETE FROM repos WHERE id = ?", (repo_id,))
        await db.commit()
    finally:
        await db.close()

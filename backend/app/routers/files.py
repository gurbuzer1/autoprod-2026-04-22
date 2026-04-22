from fastapi import APIRouter, Depends, HTTPException, status

from app.auth import verify_api_key
from app.database import get_db

router = APIRouter(prefix="/repos", tags=["files"], dependencies=[Depends(verify_api_key)])


@router.get("/{repo_id}/files")
async def list_files(repo_id: int):
    db = await get_db()
    try:
        async with db.execute("SELECT id FROM repos WHERE id = ?", (repo_id,)) as cursor:
            row = await cursor.fetchone()
        if row is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Repo not found")

        async with db.execute(
            "SELECT * FROM files WHERE repo_id = ? ORDER BY path", (repo_id,)
        ) as cursor:
            rows = await cursor.fetchall()
        return [dict(r) for r in rows]
    finally:
        await db.close()

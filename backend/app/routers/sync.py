from fastapi import APIRouter, Depends, HTTPException, status

from app.auth import verify_api_key
from app.database import get_db
from app.indexer.pipeline import run_sync

router = APIRouter(prefix="/repos", tags=["sync"], dependencies=[Depends(verify_api_key)])


@router.post("/{repo_id}/sync")
async def sync_repo(repo_id: int):
    db = await get_db()
    try:
        async with db.execute("SELECT * FROM repos WHERE id = ?", (repo_id,)) as cursor:
            row = await cursor.fetchone()
        if row is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Repo not found")

        repo = dict(row)
        result = await run_sync(
            repo_id=repo_id,
            repo_path=repo["path"],
            language=repo["language"],
            db=db,
        )
        return result
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(exc),
        )
    finally:
        await db.close()

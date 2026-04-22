import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import init_db
from app.routers import files, repos, search, sync

# Ensure data directories exist before anything tries to use them
os.makedirs(os.path.dirname(settings.db_path) or ".", exist_ok=True)
os.makedirs(settings.chroma_path, exist_ok=True)

app = FastAPI(title="ContextPilot", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    await init_db()


@app.get("/health", tags=["health"])
async def health():
    return {"status": "ok", "version": "0.1.0"}


app.include_router(repos.router)
app.include_router(sync.router)
app.include_router(search.router)
app.include_router(files.router)

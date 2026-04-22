# PRODUCT.md — ContextPilot Full Specification

> Full idea + plans for future development runs to reference.

---

## IDEA

**Product Name**: ContextPilot

**One-liner**: An AI-powered context manager that automatically tracks, indexes, and injects the right codebase context into any LLM-based coding agent — so developers stop losing time re-explaining their project every session.

**Target User**: Senior software engineers and indie hackers (solo/small teams of 1–5) who use multiple AI coding agents (Cursor, Claude Code, Copilot) daily and waste 20–40 minutes per day on repeated context-setting, prompt scaffolding, and correcting hallucinations caused by stale or missing codebase knowledge.

**Core Problem**: Every AI coding session starts from zero. AI coding tools have no persistent, structured memory of architecture decisions, naming conventions, repo topology, or past reasoning. Developers constantly re-paste README sections, re-explain domain models, and re-describe constraints — a hidden productivity tax that compounds across a team.

**Why Now**: The AI coding agent market just crossed a critical inflection point. Claude Code powers GitHub Copilot's enterprise tier. Cursor is the dominant AI IDE. The research frontier (ArXiv, April 2026) has moved to multi-agent, agentic, and long-context systems — all of which require persistent, structured context to work reliably. Yet no tool has solved the cross-session, cross-tool context persistence problem.

**Market Signal**: The top complaint in Cursor and Claude Code subreddits is context loss between sessions. Product Hunt's AI Infrastructure category is a top-rated emerging segment for 2026. The research community is converging on RAG optimization and agent knowledge distillation — a signal the applied tooling gap is about to be filled.

---

## BACKEND PLAN (Final, post-validator)

### Tech Stack
- FastAPI (Python 3.11) + uvicorn
- SQLite (via aiosqlite) for metadata
- ChromaDB for vector storage (replaces sqlite-vss — no arm64 wheel)
- sentence-transformers `all-MiniLM-L6-v2` (90MB, CPU, no trust_remote_code)
- tree-sitter >= 0.21 (new API: `Language(module.language())`)
- Docker Compose deployment

### Data Model

**SQLite tables:**
- `repos` — id, name, path, language, created_at, last_synced
- `files` — id, repo_id, path, language, size_bytes, checksum, indexed_at
- `snippets` — id, repo_id, label, content, tags (JSON), created_at

**ChromaDB collection:**
- `code_chunks` — document (chunk text), embedding (384-dim), metadata (repo_id, file_id, file_path, language, chunk_type, start_line, end_line), id (`{file_id}_{chunk_index}`)

### API Endpoints

- `GET /health` — liveness probe (no auth)
- `GET /repos` — list repos
- `POST /repos` — register new repo
- `GET /repos/{id}` — repo detail
- `DELETE /repos/{id}` — remove repo + data
- `POST /repos/{id}/sync` — synchronous full re-index
- `GET /repos/{id}/files` — list indexed files
- `POST /search` — semantic chunk search (query, repo_ids, top_k)
- `POST /context/build` — build formatted context block (query, max_tokens, format)
- `GET/POST/DELETE /snippets` — saved snippet CRUD

### Auth
Single `API_KEY` env var. Bearer token in `Authorization: Bearer <key>` header. No database table.

### Background Tasks
None for MVP. Sync is synchronous in the request handler.

### Embedding Strategy
- Model: `all-MiniLM-L6-v2` (384-dim)
- Chunking: tree-sitter AST nodes (functions, classes) → fallback 50-line sliding window
- Max chunk: 512 tokens
- Batch size: 32 chunks per embed call
- ChromaDB upsert (idempotent re-sync)

### Validator Corrections Applied
1. sqlite-vss → ChromaDB (arm64 issue)
2. CORS middleware added (localhost:3000)
3. CPU-only torch (explicit index URL)
4. nomic model → all-MiniLM-L6-v2 (no trust_remote_code)
5. watchdog daemon removed (manual sync only)
6. file_deps table removed
7. api_keys table → single env var
8. sync made synchronous (no job polling)
9. decisions/ADR feature deferred to v2

---

## FRONTEND PLAN (Final, post-validator)

### Tech Stack
- Next.js 15 (App Router), React 19
- Tailwind CSS v4
- shadcn/ui components
- TanStack Query v5 (server state)
- Zustand v5 + persist middleware (client state)
- Axios with request interceptor (API key injection)
- react-hook-form + zod v3 + @hookform/resolvers v3
- react-syntax-highlighter (PrismLight) for code display

### Pages (3 pages)
- `/` → redirect to `/indexer`
- `/indexer` — Add/manage repos, trigger sync, view status
- `/context` — Search chunks, preview results, build inject block
- `/settings` — API key + base URL config (persisted to localStorage)

### State Management
- **Zustand** (persisted): `settingsStore` (apiKey, baseUrl), `contextStore` (selectedRepoId, query, topK, format, maxTokens)
- **React Query**: repos list, sync mutation, search mutation, inject mutation, health check

### Key UX Flows

**Flow 1 — Index a repo:**
Add Repo dialog → POST /repos → Sync button → POST /repos/{id}/sync → SyncResultBanner shows "1,204 chunks from 38 files"

**Flow 2 — Search & inject:**
Pick repo → type query → adjust top-K → Search → ChunkCards render with score badges + syntax-highlighted code → pick format → Inject → copy `context_block` string → paste into LLM

### Validator Corrections Applied
1. 7 pages → 3 pages (cut Dashboard, decisions pages)
2. zod@3 + @hookform/resolvers@3 (version compatibility)
3. react-syntax-highlighter instead of shiki (stable API)
4. API key interceptor in axios client
5. Next.js 15 kept (no upgrade to 16)

---

## AUTOPROD METADATA

- Created: 2026-04-22
- Pipeline: autoprod v1
- Idea source: Trending AI developer tools + HN Show HN + IndieHackers (April 2026)
- Validator corrections: 9 backend, 5 frontend

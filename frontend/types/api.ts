export interface Repo {
  id: number
  name: string
  path: string
  language: string
  created_at: string
  last_synced: string | null
}

export interface SyncResult {
  repo_id: number
  files_scanned: number
  files_indexed: number
  files_removed: number
  chunks_total: number
  duration_seconds: number
}

export interface ChunkResult {
  chunk_id: string
  repo_id: number
  file_path: string
  chunk_type: string
  start_line: number
  end_line: number
  content: string
  score: number
}

export interface InjectResult {
  context_block: string
  chunks_used: number
  estimated_tokens: number
  sources: string[]
}

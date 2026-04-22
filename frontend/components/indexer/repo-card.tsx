'use client'

import { Trash2, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { useDeleteRepo, useSyncRepo } from '@/hooks/use-repos'
import type { Repo, SyncResult } from '@/types/api'

interface Props {
  repo: Repo
  onSync: (result: SyncResult) => void
}

const langColors: Record<string, string> = {
  python: 'bg-blue-900 text-blue-300',
  javascript: 'bg-yellow-900 text-yellow-300',
  typescript: 'bg-blue-900 text-blue-200',
  go: 'bg-cyan-900 text-cyan-300',
}

export default function RepoCard({ repo, onSync }: Props) {
  const deleteRepo = useDeleteRepo()
  const syncRepo = useSyncRepo()

  const handleSync = async () => {
    try {
      const result = await syncRepo.mutateAsync(repo.id)
      onSync(result)
    } catch {
      toast.error('Sync failed')
    }
  }

  const handleDelete = async () => {
    if (!confirm(`Delete repo "${repo.name}"?`)) return
    try {
      await deleteRepo.mutateAsync(repo.id)
      toast.success('Repo deleted')
    } catch {
      toast.error('Delete failed')
    }
  }

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex items-center gap-4">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-semibold truncate">{repo.name}</span>
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              langColors[repo.language] ?? 'bg-slate-700 text-slate-300'
            }`}
          >
            {repo.language}
          </span>
        </div>
        <p className="text-xs text-slate-400 font-mono truncate">{repo.path}</p>
        <p className="text-xs text-slate-500 mt-1">
          {repo.last_synced
            ? `Last synced: ${new Date(repo.last_synced).toLocaleString()}`
            : 'Never synced'}
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={handleSync}
          disabled={syncRepo.isPending}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg bg-violet-700 hover:bg-violet-600 disabled:opacity-50 transition-colors"
        >
          <RefreshCw size={14} className={syncRepo.isPending ? 'animate-spin' : ''} />
          Sync
        </button>
        <button
          onClick={handleDelete}
          disabled={deleteRepo.isPending}
          className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-50"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  )
}

'use client'

import RepoCard from './repo-card'
import type { Repo, SyncResult } from '@/types/api'

interface Props {
  repos: Repo[]
  isLoading: boolean
  onSync: (result: SyncResult) => void
}

export default function RepoList({ repos, isLoading, onSync }: Props) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-slate-800 border border-slate-700 rounded-xl p-4 h-20 animate-pulse"
          />
        ))}
      </div>
    )
  }

  if (repos.length === 0) {
    return (
      <div className="text-center py-16 text-slate-400">
        <p className="text-lg">No repos yet.</p>
        <p className="text-sm mt-1">Add one to get started.</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {repos.map((repo) => (
        <RepoCard key={repo.id} repo={repo} onSync={onSync} />
      ))}
    </div>
  )
}

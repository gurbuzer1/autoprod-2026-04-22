'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useRepos } from '@/hooks/use-repos'
import RepoList from '@/components/indexer/repo-list'
import RepoFormDialog from '@/components/indexer/repo-form-dialog'
import SyncResultBanner from '@/components/indexer/sync-result-banner'
import type { SyncResult } from '@/types/api'

export default function IndexerPage() {
  const [showDialog, setShowDialog] = useState(false)
  const [syncResult, setSyncResult] = useState<SyncResult | null>(null)
  const { data: repos = [], isLoading } = useRepos()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Repo Indexer</h1>
        <button
          onClick={() => setShowDialog(true)}
          className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          Add Repo
        </button>
      </div>

      {syncResult && (
        <SyncResultBanner
          result={syncResult}
          onClose={() => setSyncResult(null)}
        />
      )}

      <RepoList
        repos={repos}
        isLoading={isLoading}
        onSync={(result) => setSyncResult(result)}
      />

      {showDialog && (
        <RepoFormDialog onClose={() => setShowDialog(false)} />
      )}
    </div>
  )
}

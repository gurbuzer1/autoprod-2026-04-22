'use client'

import { useState } from 'react'
import SearchPanel from '@/components/context/search-panel'
import ChunkCard from '@/components/context/chunk-card'
import InjectPanel from '@/components/context/inject-panel'
import { useSearchContext, useInjectContext } from '@/hooks/use-context'
import { useContextStore } from '@/lib/store'
import type { ChunkResult, InjectResult } from '@/types/api'

export default function ContextPage() {
  const [chunks, setChunks] = useState<ChunkResult[]>([])
  const [injectResult, setInjectResult] = useState<InjectResult | null>(null)
  const { selectedRepoId, query, topK } = useContextStore()

  const searchMutation = useSearchContext()
  const injectMutation = useInjectContext()

  const handleSearch = async (q: string, repoId: number | null, k: number) => {
    const repoIds = repoId != null ? [repoId] : []
    const results = await searchMutation.mutateAsync({ query: q, repo_ids: repoIds, top_k: k })
    setChunks(results)
    setInjectResult(null)
  }

  const handleBuild = async (format: string, maxTokens: number) => {
    const repoIds = selectedRepoId != null ? [selectedRepoId] : []
    const result = await injectMutation.mutateAsync({
      query,
      repo_ids: repoIds,
      top_k: topK,
      max_tokens: maxTokens,
      format,
    })
    setInjectResult(result)
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Context Builder</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SearchPanel onSearch={handleSearch} isLoading={searchMutation.isPending} />
        <InjectPanel
          onBuild={handleBuild}
          isLoading={injectMutation.isPending}
          result={injectResult}
          hasChunks={chunks.length > 0}
        />
      </div>

      {chunks.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-300">
            Results <span className="text-sm font-normal text-slate-400">({chunks.length} chunks)</span>
          </h2>
          {chunks.map((chunk) => (
            <ChunkCard key={chunk.chunk_id} chunk={chunk} />
          ))}
        </div>
      )}
    </div>
  )
}

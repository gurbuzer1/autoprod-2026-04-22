'use client'

import { Search } from 'lucide-react'
import { useRepos } from '@/hooks/use-repos'
import { useContextStore } from '@/lib/store'

interface Props {
  onSearch: (query: string, repoId: number | null, topK: number) => void
  isLoading: boolean
}

export default function SearchPanel({ onSearch, isLoading }: Props) {
  const { data: repos = [] } = useRepos()
  const { selectedRepoId, query, topK, setField } = useContextStore()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    onSearch(query, selectedRepoId, topK)
  }

  return (
    <form onSubmit={handleSubmit} className="bg-slate-800 border border-slate-700 rounded-xl p-4 space-y-4">
      <h2 className="text-lg font-semibold">Search</h2>

      <div>
        <label className="block text-sm font-medium mb-1 text-slate-300">Repository</label>
        <select
          value={selectedRepoId ?? ''}
          onChange={(e) =>
            setField('selectedRepoId', e.target.value ? Number(e.target.value) : null)
          }
          className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
        >
          <option value="">All repositories</option>
          {repos.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1 text-slate-300">Query</label>
        <textarea
          value={query}
          onChange={(e) => setField('query', e.target.value)}
          rows={4}
          placeholder="Describe what you're looking for..."
          className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2 text-slate-300">
          Top-K results: <span className="text-violet-400">{topK}</span>
        </label>
        <input
          type="range"
          min={1}
          max={20}
          value={topK}
          onChange={(e) => setField('topK', Number(e.target.value))}
          className="w-full accent-violet-500"
        />
        <div className="flex justify-between text-xs text-slate-500 mt-1">
          <span>1</span>
          <span>20</span>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading || !query.trim()}
        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 rounded-lg text-sm font-medium transition-colors"
      >
        <Search size={15} />
        {isLoading ? 'Searching...' : 'Search'}
      </button>
    </form>
  )
}

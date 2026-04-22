'use client'

import { Copy, Zap } from 'lucide-react'
import { toast } from 'sonner'
import { useContextStore } from '@/lib/store'
import { estimateTokens } from '@/lib/utils'
import type { InjectResult } from '@/types/api'

interface Props {
  onBuild: (format: string, maxTokens: number) => void
  isLoading: boolean
  result: InjectResult | null
  hasChunks: boolean
}

export default function InjectPanel({ onBuild, isLoading, result, hasChunks }: Props) {
  const { format, maxTokens, setField } = useContextStore()

  const handleCopy = async () => {
    if (!result) return
    await navigator.clipboard.writeText(result.context_block)
    toast.success('Copied!')
  }

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 space-y-4">
      <h2 className="text-lg font-semibold">Build Context Block</h2>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1 text-slate-300">Format</label>
          <select
            value={format}
            onChange={(e) => setField('format', e.target.value as 'markdown' | 'xml' | 'plain')}
            className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            <option value="markdown">Markdown</option>
            <option value="xml">XML</option>
            <option value="plain">Plain</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1 text-slate-300">Max Tokens</label>
          <input
            type="number"
            value={maxTokens}
            onChange={(e) => setField('maxTokens', Number(e.target.value))}
            min={100}
            max={32000}
            className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>
      </div>

      <button
        onClick={() => onBuild(format, maxTokens)}
        disabled={isLoading || !hasChunks}
        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 rounded-lg text-sm font-medium transition-colors"
      >
        <Zap size={15} />
        {isLoading ? 'Building...' : 'Build Context Block'}
      </button>

      {result && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex gap-2 text-xs">
              <span className="bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full">
                {result.chunks_used} chunks
              </span>
              <span className="bg-violet-900 text-violet-300 px-2 py-0.5 rounded-full">
                ~{estimateTokens(result.context_block)} tokens
              </span>
            </div>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 text-xs px-3 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 transition-colors"
            >
              <Copy size={12} />
              Copy
            </button>
          </div>
          <pre className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-xs font-mono overflow-auto max-h-80 text-slate-200 whitespace-pre-wrap">
            {result.context_block}
          </pre>
        </div>
      )}
    </div>
  )
}

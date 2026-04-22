'use client'

import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { extToLanguage } from '@/lib/utils'
import type { ChunkResult } from '@/types/api'

interface Props {
  chunk: ChunkResult
}

function scoreColor(score: number) {
  if (score >= 0.8) return 'bg-green-900 text-green-300'
  if (score >= 0.5) return 'bg-yellow-900 text-yellow-300'
  return 'bg-red-900 text-red-300'
}

export default function ChunkCard({ chunk }: Props) {
  const language = extToLanguage(chunk.file_path)

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 px-4 py-2 border-b border-slate-700 bg-slate-900/50">
        <span className="text-xs font-mono text-slate-300 truncate flex-1">
          {chunk.file_path}
        </span>
        <span className="text-xs px-2 py-0.5 rounded-full bg-slate-700 text-slate-300">
          L{chunk.start_line}–{chunk.end_line}
        </span>
        <span className="text-xs px-2 py-0.5 rounded-full bg-slate-700 text-slate-300">
          {chunk.chunk_type}
        </span>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${scoreColor(chunk.score)}`}>
          {chunk.score.toFixed(3)}
        </span>
      </div>
      <div className="text-xs overflow-auto max-h-64">
        <SyntaxHighlighter
          language={language}
          style={vscDarkPlus}
          customStyle={{ margin: 0, background: 'transparent', fontSize: '0.75rem' }}
          showLineNumbers
          startingLineNumber={chunk.start_line}
        >
          {chunk.content}
        </SyntaxHighlighter>
      </div>
    </div>
  )
}

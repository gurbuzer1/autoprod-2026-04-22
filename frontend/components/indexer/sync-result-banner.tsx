'use client'

import { useEffect } from 'react'
import { X } from 'lucide-react'
import type { SyncResult } from '@/types/api'

interface Props {
  result: SyncResult
  onClose: () => void
}

export default function SyncResultBanner({ result, onClose }: Props) {
  useEffect(() => {
    const id = setTimeout(onClose, 8000)
    return () => clearTimeout(id)
  }, [onClose])

  return (
    <div className="flex items-center justify-between bg-green-900/50 border border-green-600 rounded-lg px-4 py-3 text-sm text-green-300">
      <span>
        Sync complete: {result.chunks_total} chunks from {result.files_indexed} files in{' '}
        {result.duration_seconds.toFixed(1)}s
      </span>
      <button onClick={onClose} className="ml-4 hover:text-green-100">
        <X size={16} />
      </button>
    </div>
  )
}

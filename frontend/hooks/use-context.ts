import { useMutation } from '@tanstack/react-query'
import apiClient from '@/lib/axios'
import type { ChunkResult, InjectResult } from '@/types/api'

export function useSearchContext() {
  return useMutation({
    mutationFn: (body: { query: string; repo_ids: number[]; top_k: number }) =>
      apiClient.post<ChunkResult[]>('/search', body).then((r) => r.data),
  })
}

export function useInjectContext() {
  return useMutation({
    mutationFn: (body: {
      query: string
      repo_ids: number[]
      top_k: number
      max_tokens: number
      format: string
    }) =>
      apiClient.post<InjectResult>('/context/build', body).then((r) => r.data),
  })
}

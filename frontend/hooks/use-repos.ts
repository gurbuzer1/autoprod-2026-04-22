import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from '@/lib/axios'
import type { Repo, SyncResult } from '@/types/api'

export function useRepos() {
  return useQuery<Repo[]>({
    queryKey: ['repos'],
    queryFn: async () => {
      const { data } = await apiClient.get('/repos')
      return data
    },
  })
}

export function useCreateRepo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: { name: string; path: string; language: string }) =>
      apiClient.post<Repo>('/repos', body).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['repos'] }),
  })
}

export function useDeleteRepo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) =>
      apiClient.delete(`/repos/${id}`).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['repos'] }),
  })
}

export function useSyncRepo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) =>
      apiClient.post<SyncResult>(`/repos/${id}/sync`).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['repos'] }),
  })
}

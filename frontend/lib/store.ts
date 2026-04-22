import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface SettingsState {
  apiKey: string
  baseUrl: string
  setApiKey: (key: string) => void
  setBaseUrl: (url: string) => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      apiKey: '',
      baseUrl: 'http://localhost:8000',
      setApiKey: (apiKey) => set({ apiKey }),
      setBaseUrl: (baseUrl) => set({ baseUrl }),
    }),
    { name: 'cp-settings' }
  )
)

type Format = 'markdown' | 'xml' | 'plain'

interface ContextState {
  selectedRepoId: number | null
  query: string
  topK: number
  format: Format
  maxTokens: number
  setField: <K extends keyof Omit<ContextState, 'setField'>>(
    key: K,
    value: ContextState[K]
  ) => void
}

export const useContextStore = create<ContextState>()(
  persist(
    (set) => ({
      selectedRepoId: null,
      query: '',
      topK: 5,
      format: 'markdown',
      maxTokens: 2000,
      setField: (key, value) => set({ [key]: value } as Partial<ContextState>),
    }),
    { name: 'cp-context' }
  )
)

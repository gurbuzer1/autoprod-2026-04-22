import axios from 'axios'
import { useSettingsStore } from '@/lib/store'

const apiClient = axios.create()

apiClient.interceptors.request.use((config) => {
  const { baseUrl, apiKey } = useSettingsStore.getState()
  config.baseURL = baseUrl
  if (apiKey) {
    config.headers['Authorization'] = `Bearer ${apiKey}`
  }
  return config
})

export default apiClient

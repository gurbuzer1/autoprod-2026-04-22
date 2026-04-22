'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff, CheckCircle, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { useSettingsStore } from '@/lib/store'
import apiClient from '@/lib/axios'

interface FormData {
  apiKey: string
  baseUrl: string
}

export default function SettingsPage() {
  const { apiKey, baseUrl, setApiKey, setBaseUrl } = useSettingsStore()
  const [showKey, setShowKey] = useState(false)
  const [healthStatus, setHealthStatus] = useState<'ok' | 'error' | null>(null)
  const [testing, setTesting] = useState(false)

  const { register, handleSubmit, formState: { isDirty } } = useForm<FormData>({
    defaultValues: { apiKey, baseUrl },
  })

  const onSubmit = (data: FormData) => {
    setApiKey(data.apiKey)
    setBaseUrl(data.baseUrl)
    toast.success('Settings saved')
  }

  const testConnection = async () => {
    setTesting(true)
    setHealthStatus(null)
    try {
      await apiClient.get('/health')
      setHealthStatus('ok')
      toast.success('Connection successful')
    } catch {
      setHealthStatus('error')
      toast.error('Connection failed')
    } finally {
      setTesting(false)
    }
  }

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-slate-800 border border-slate-700 rounded-xl p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium mb-1 text-slate-300">API Key</label>
          <div className="relative">
            <input
              {...register('apiKey')}
              type={showKey ? 'text' : 'password'}
              placeholder="sk-..."
              className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
            >
              {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1 text-slate-300">Backend URL</label>
          <input
            {...register('baseUrl')}
            type="url"
            className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="flex gap-3 pt-1">
          <button
            type="submit"
            className="px-4 py-2 text-sm rounded-lg bg-violet-600 hover:bg-violet-500 font-medium transition-colors"
          >
            Save
          </button>
          <button
            type="button"
            onClick={testConnection}
            disabled={testing}
            className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg bg-slate-700 hover:bg-slate-600 disabled:opacity-50 transition-colors"
          >
            {healthStatus === 'ok' && <CheckCircle size={15} className="text-green-400" />}
            {healthStatus === 'error' && <XCircle size={15} className="text-red-400" />}
            {testing ? 'Testing...' : 'Test Connection'}
          </button>
        </div>
      </form>
    </div>
  )
}

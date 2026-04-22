'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import apiClient from '@/lib/axios'
import { cn } from '@/lib/utils'

const links = [
  { href: '/indexer', label: 'Indexer' },
  { href: '/context', label: 'Context' },
  { href: '/settings', label: 'Settings' },
]

export default function Nav() {
  const pathname = usePathname()
  const [healthy, setHealthy] = useState<boolean | null>(null)

  useEffect(() => {
    const check = async () => {
      try {
        await apiClient.get('/health')
        setHealthy(true)
      } catch {
        setHealthy(false)
      }
    }
    check()
    const id = setInterval(check, 30_000)
    return () => clearInterval(id)
  }, [])

  return (
    <nav className="border-b border-slate-800 bg-slate-900 px-4">
      <div className="max-w-7xl mx-auto flex items-center gap-6 h-14">
        <span className="font-bold text-violet-400 text-lg tracking-tight">
          ContextPilot
        </span>
        <div className="flex gap-1">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'px-3 py-1.5 rounded text-sm font-medium transition-colors',
                pathname.startsWith(href)
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              )}
            >
              {label}
            </Link>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span
            className={cn(
              'w-2.5 h-2.5 rounded-full',
              healthy === null
                ? 'bg-slate-500'
                : healthy
                ? 'bg-green-400'
                : 'bg-red-500'
            )}
          />
          <span className="text-xs text-slate-400">
            {healthy === null ? 'checking' : healthy ? 'online' : 'offline'}
          </span>
        </div>
      </div>
    </nav>
  )
}

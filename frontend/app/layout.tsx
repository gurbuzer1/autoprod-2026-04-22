import type { Metadata } from 'next'
import './globals.css'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/lib/query-client'
import { Toaster } from 'sonner'
import Nav from '@/components/nav'

export const metadata: Metadata = {
  title: 'ContextPilot',
  description: 'AI-powered context manager',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100">
        <QueryClientProvider client={queryClient}>
          <Nav />
          <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
          <Toaster richColors position="top-right" />
        </QueryClientProvider>
      </body>
    </html>
  )
}

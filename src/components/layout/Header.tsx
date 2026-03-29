'use client'
import { useAuth } from '@/hooks/useAuth'
import { getGreeting, formatDate } from '@/lib/utils'

export function Header() {
  const { profile } = useAuth()
  const today = formatDate(new Date().toISOString())

  return (
    <header className="bg-white border-b border-brand-gray-200 px-6 py-4 flex items-center justify-between">
      <div>
        <h1 className="text-lg font-semibold text-brand-gray-400">
          {getGreeting()}, {profile?.full_name.split(' ')[0]} 👋
        </h1>
        <p className="text-sm text-brand-gray-300">{today}</p>
      </div>
    </header>
  )
}

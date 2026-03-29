'use client'
import { Lead } from '@/types'
import { Avatar } from '@/components/ui/avatar'
import { timeAgo, cn } from '@/lib/utils'

interface ConversationListProps {
  leads: Lead[]
  selectedId: string | null
  onSelect: (lead: Lead) => void
  search: string
  filter: 'all' | 'unread' | 'mine'
  currentUserId: string
}

// Mock unread counts
const MOCK_UNREAD: Record<string, number> = {}

export function ConversationList({ leads, selectedId, onSelect, search, filter, currentUserId }: ConversationListProps) {
  const filtered = leads.filter(lead => {
    if (search && !lead.name.toLowerCase().includes(search.toLowerCase())) return false
    if (filter === 'mine' && lead.assigned_to !== currentUserId) return false
    return true
  })

  return (
    <div className="flex-1 overflow-y-auto">
      {filtered.length === 0 ? (
        <div className="flex items-center justify-center h-32">
          <p className="text-sm text-brand-gray-300">Nenhuma conversa</p>
        </div>
      ) : filtered.map(lead => {
        const unread = MOCK_UNREAD[lead.id] || 0
        const lastMsg = 'Toque para ver a conversa'
        return (
          <button
            key={lead.id}
            onClick={() => onSelect(lead)}
            className={cn(
              'w-full flex items-center gap-3 px-4 py-3 hover:bg-brand-gray-100/50 transition-colors border-b border-brand-gray-100 text-left',
              selectedId === lead.id && 'bg-brand-yellow-100/30'
            )}
          >
            <div className="relative flex-shrink-0">
              <Avatar name={lead.name} size="md" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <p className={cn('text-sm truncate', unread > 0 ? 'font-semibold text-brand-gray-400' : 'text-brand-gray-400')}>
                  {lead.name}
                </p>
                <span className="text-[10px] text-brand-gray-300 ml-2 flex-shrink-0">
                  {timeAgo(lead.last_interaction_at)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-xs text-brand-gray-300 truncate">{lastMsg}</p>
                {unread > 0 && (
                  <span className="ml-2 bg-green-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center flex-shrink-0">
                    {unread}
                  </span>
                )}
              </div>
            </div>
          </button>
        )
      })}
    </div>
  )
}

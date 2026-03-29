'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Lead } from '@/types'
import { ConversationList } from '@/components/chat/ConversationList'
import { ChatWindow } from '@/components/chat/ChatWindow'
import { Input } from '@/components/ui/input'
import { Search } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function ConversasPage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'unread' | 'mine'>('all')
  const [currentUserId, setCurrentUserId] = useState('')
  const supabase = createClient()

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) setCurrentUserId(user.id)

      const { data } = await supabase
        .from('leads')
        .select('*, source:lead_sources(*), stage:funnel_stages(*), assignee:profiles(*)')
        .not('stage_id', 'is', null)
        .order('last_interaction_at', { ascending: false, nullsFirst: false })
      setLeads((data || []) as Lead[])
    }
    init()
  }, [])

  const filterTabs = [
    { id: 'all', label: 'Todas' },
    { id: 'unread', label: 'Não lidas' },
    { id: 'mine', label: 'Minhas' },
  ] as const

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Left panel - conversation list */}
      <div className="w-80 flex-shrink-0 border-r border-brand-gray-200 bg-white flex flex-col">
        {/* Search */}
        <div className="p-3 border-b border-brand-gray-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gray-300" />
            <Input
              placeholder="Buscar conversa..."
              className="pl-9 h-8 text-sm"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex border-b border-brand-gray-200">
          {filterTabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={cn(
                'flex-1 py-2 text-xs font-medium transition-colors',
                filter === tab.id
                  ? 'text-brand-gray-400 border-b-2 border-brand-yellow-200'
                  : 'text-brand-gray-300 hover:text-brand-gray-400'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Conversation list */}
        <ConversationList
          leads={leads}
          selectedId={selectedLead?.id || null}
          onSelect={setSelectedLead}
          search={search}
          filter={filter}
          currentUserId={currentUserId}
        />
      </div>

      {/* Right panel - chat */}
      <ChatWindow
        lead={selectedLead}
        onViewLead={lead => window.open(`/leads?id=${lead.id}`, '_blank')}
        onBack={() => setSelectedLead(null)}
      />
    </div>
  )
}

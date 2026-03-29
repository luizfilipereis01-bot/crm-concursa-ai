'use client'
'use client'
import { useState, useCallback, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { KanbanBoard } from '@/components/kanban/KanbanBoard'
import { NewLeadModal } from '@/components/leads/NewLeadModal'
import { LeadDrawer } from '@/components/leads/LeadDrawer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FunnelStage, Lead, LeadSource, Profile } from '@/types'
import { Plus, Search, Filter } from 'lucide-react'
import { useLeadsRealtime } from '@/hooks/useRealtime'
import toast from 'react-hot-toast'

export default function FunilPage() {
  const [stages, setStages] = useState<FunnelStage[]>([])
  const [sources, setSources] = useState<LeadSource[]>([])
  const [sellers, setSellers] = useState<Profile[]>([])
  const [leadsByStage, setLeadsByStage] = useState<Record<string, Lead[]>>({})
  const [loading, setLoading] = useState(true)
  const [showNewLead, setShowNewLead] = useState(false)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [filterSeller, setFilterSeller] = useState<string>('all')
  const [filterSource, setFilterSource] = useState<string>('all')
  const [search, setSearch] = useState('')
  const supabase = createClient()

  const fetchData = useCallback(async () => {
    const [stagesRes, sourcesRes, sellersRes, leadsRes] = await Promise.all([
      supabase.from('funnel_stages').select('*').order('position'),
      supabase.from('lead_sources').select('*').eq('is_active', true),
      supabase.from('profiles').select('*').eq('role', 'vendedor'),
      supabase.from('leads').select(`
        *,
        source:lead_sources(*),
        stage:funnel_stages(*),
        assignee:profiles(*)
      `).order('created_at', { ascending: false }),
    ])

    setStages(stagesRes.data || [])
    setSources(sourcesRes.data || [])
    setSellers(sellersRes.data || [])

    let leads = (leadsRes.data || []) as Lead[]

    // Apply filters
    if (filterSeller !== 'all') leads = leads.filter(l => l.assigned_to === filterSeller)
    if (filterSource !== 'all') leads = leads.filter(l => l.source_id === filterSource)
    if (search) leads = leads.filter(l =>
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.phone.includes(search)
    )

    // Group by stage
    const grouped: Record<string, Lead[]> = {}
    for (const stage of stagesRes.data || []) {
      grouped[stage.id] = leads.filter(l => l.stage_id === stage.id)
    }
    setLeadsByStage(grouped)
    setLoading(false)
  }, [filterSeller, filterSource, search])

  useEffect(() => { fetchData() }, [fetchData])

  // Realtime: new lead appears in kanban
  useLeadsRealtime(
    useCallback(async () => {
      await fetchData()
      toast.success('Novo lead chegou!', { icon: '🎉' })
    }, [fetchData]),
    useCallback(() => { fetchData() }, [fetchData])
  )

  return (
    <div className="flex flex-col h-screen">
      {/* Toolbar */}
      <div className="bg-white border-b border-brand-gray-200 px-6 py-3 flex items-center gap-3">
        <h1 className="page-header mr-4">Funil de Vendas</h1>
        
        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gray-300" />
          <Input
            placeholder="Buscar lead..."
            className="pl-9 h-8 text-sm"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Filters */}
        <Select value={filterSeller} onValueChange={setFilterSeller}>
          <SelectTrigger className="h-8 text-sm w-36">
            <SelectValue placeholder="Vendedor" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {sellers.map(s => (
              <SelectItem key={s.id} value={s.id}>{s.full_name.split(' ')[0]}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filterSource} onValueChange={setFilterSource}>
          <SelectTrigger className="h-8 text-sm w-36">
            <SelectValue placeholder="Fonte" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as fontes</SelectItem>
            {sources.map(s => (
              <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="ml-auto">
          <Button onClick={() => setShowNewLead(true)} size="sm">
            <Plus className="w-4 h-4" />
            Novo Lead
          </Button>
        </div>
      </div>

      {/* Kanban */}
      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-brand-yellow-200 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="flex-1 overflow-hidden">
          <KanbanBoard
            stages={stages}
            leadsByStage={leadsByStage}
            onLeadClick={setSelectedLead}
            onLeadsUpdate={fetchData}
          />
        </div>
      )}

      {/* Modals */}
      <NewLeadModal
        open={showNewLead}
        onClose={() => setShowNewLead(false)}
        stages={stages}
        sources={sources}
        sellers={sellers}
        onSuccess={fetchData}
      />

      {selectedLead && (
        <LeadDrawer
          lead={selectedLead}
          open={!!selectedLead}
          onClose={() => setSelectedLead(null)}
          stages={stages}
          sellers={sellers}
          onUpdate={fetchData}
        />
      )}
    </div>
  )
}

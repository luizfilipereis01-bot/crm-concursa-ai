'use client'
import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Lead, FunnelStage, LeadSource, Profile } from '@/types'
import { LeadDrawer } from '@/components/leads/LeadDrawer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Avatar } from '@/components/ui/avatar'
import { formatCurrency, formatPhone, timeAgo, cn, getInteractionUrgency } from '@/lib/utils'
import { getTagColor } from '@/lib/constants'
import { Search, Download, Plus, ArrowUpDown } from 'lucide-react'
import { NewLeadModal } from '@/components/leads/NewLeadModal'

type SortField = 'name' | 'created_at' | 'last_interaction_at' | 'value'
type SortDir = 'asc' | 'desc'

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [stages, setStages] = useState<FunnelStage[]>([])
  const [sources, setSources] = useState<LeadSource[]>([])
  const [sellers, setSellers] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStage, setFilterStage] = useState('all')
  const [filterSource, setFilterSource] = useState('all')
  const [filterSeller, setFilterSeller] = useState('all')
  const [sortField, setSortField] = useState<SortField>('created_at')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [selected, setSelected] = useState<string[]>([])
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [showNewLead, setShowNewLead] = useState(false)
  const supabase = createClient()

  const fetchData = useCallback(async () => {
    const [stagesRes, sourcesRes, sellersRes] = await Promise.all([
      supabase.from('funnel_stages').select('*').order('position'),
      supabase.from('lead_sources').select('*').eq('is_active', true),
      supabase.from('profiles').select('*').eq('role', 'vendedor'),
    ])
    setStages(stagesRes.data || [])
    setSources(sourcesRes.data || [])
    setSellers(sellersRes.data || [])

    let query = supabase
      .from('leads')
      .select('*, source:lead_sources(*), stage:funnel_stages(*), assignee:profiles(*)')
      .order(sortField, { ascending: sortDir === 'asc' })

    if (filterStage !== 'all') query = query.eq('stage_id', filterStage)
    if (filterSource !== 'all') query = query.eq('source_id', filterSource)
    if (filterSeller !== 'all') query = query.eq('assigned_to', filterSeller)
    if (search) query = query.or(`name.ilike.%${search}%,phone.ilike.%${search}%,email.ilike.%${search}%`)

    const { data } = await query
    setLeads((data || []) as Lead[])
    setLoading(false)
  }, [filterStage, filterSource, filterSeller, search, sortField, sortDir])

  useEffect(() => { fetchData() }, [fetchData])

  const toggleSort = (field: SortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(field); setSortDir('desc') }
  }

  const exportCSV = () => {
    const toExport = selected.length > 0 ? leads.filter(l => selected.includes(l.id)) : leads
    const headers = ['Nome', 'Telefone', 'Email', 'Fonte', 'Etapa', 'Vendedor', 'Valor', 'Criado em']
    const rows = toExport.map(l => [
      l.name, l.phone, l.email || '', l.source?.name || '', l.stage?.name || '',
      l.assignee?.full_name || '', l.value, l.created_at
    ])
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'leads.csv'; a.click()
  }

  const SortButton = ({ field, label }: { field: SortField; label: string }) => (
    <button
      onClick={() => toggleSort(field)}
      className="flex items-center gap-1 text-xs font-semibold text-brand-gray-400 hover:text-brand-gray-400 uppercase tracking-wider"
    >
      {label}
      <ArrowUpDown className={cn('w-3 h-3', sortField === field ? 'text-brand-yellow-300' : 'text-brand-gray-300')} />
    </button>
  )

  const urgencyColors = {
    none: '',
    warning: 'bg-brand-yellow-100 text-brand-yellow-400',
    alert: 'bg-brand-orange-100 text-brand-orange-200',
    critical: 'bg-red-50 text-brand-orange-300',
  }

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="page-header">Lista de Leads</h1>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={exportCSV}>
            <Download className="w-4 h-4" />
            Exportar CSV
          </Button>
          <Button size="sm" onClick={() => setShowNewLead(true)}>
            <Plus className="w-4 h-4" />
            Novo Lead
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gray-300" />
          <Input placeholder="Buscar por nome, telefone ou e-mail..." className="pl-9 h-8 text-sm" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={filterStage} onValueChange={setFilterStage}>
          <SelectTrigger className="h-8 text-sm w-36"><SelectValue placeholder="Etapa" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as etapas</SelectItem>
            {stages.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterSource} onValueChange={setFilterSource}>
          <SelectTrigger className="h-8 text-sm w-36"><SelectValue placeholder="Fonte" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as fontes</SelectItem>
            {sources.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterSeller} onValueChange={setFilterSeller}>
          <SelectTrigger className="h-8 text-sm w-36"><SelectValue placeholder="Vendedor" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {sellers.map(s => <SelectItem key={s.id} value={s.id}>{s.full_name.split(' ')[0]}</SelectItem>)}
          </SelectContent>
        </Select>
        {selected.length > 0 && (
          <span className="badge bg-brand-yellow-100 text-brand-yellow-400 ml-auto">
            {selected.length} selecionado{selected.length > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-brand-gray-200 bg-brand-gray-100/40">
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    className="rounded border-brand-gray-300"
                    checked={selected.length === leads.length && leads.length > 0}
                    onChange={e => setSelected(e.target.checked ? leads.map(l => l.id) : [])}
                  />
                </th>
                <th className="px-4 py-3 text-left"><SortButton field="name" label="Nome" /></th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-brand-gray-400 uppercase tracking-wider">Telefone</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-brand-gray-400 uppercase tracking-wider">Fonte</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-brand-gray-400 uppercase tracking-wider">Etapa</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-brand-gray-400 uppercase tracking-wider">Vendedor</th>
                <th className="px-4 py-3 text-left"><SortButton field="value" label="Valor" /></th>
                <th className="px-4 py-3 text-left"><SortButton field="last_interaction_at" label="Último Contato" /></th>
                <th className="px-4 py-3 text-left"><SortButton field="created_at" label="Entrada" /></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} className="px-4 py-8 text-center text-brand-gray-300">Carregando...</td></tr>
              ) : leads.length === 0 ? (
                <tr><td colSpan={9} className="px-4 py-8 text-center text-brand-gray-300">Nenhum lead encontrado</td></tr>
              ) : leads.map(lead => {
                const urgency = getInteractionUrgency(lead.last_interaction_at)
                return (
                  <tr
                    key={lead.id}
                    className="border-b border-brand-gray-100 hover:bg-brand-gray-100/30 cursor-pointer transition-colors"
                    onClick={() => setSelectedLead(lead)}
                  >
                    <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        className="rounded border-brand-gray-300"
                        checked={selected.includes(lead.id)}
                        onChange={e => setSelected(prev =>
                          e.target.checked ? [...prev, lead.id] : prev.filter(id => id !== lead.id)
                        )}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar name={lead.name} size="sm" />
                        <div>
                          <p className="text-sm font-medium text-brand-gray-400">{lead.name}</p>
                          {lead.email && <p className="text-xs text-brand-gray-300">{lead.email}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-brand-gray-400">{formatPhone(lead.phone)}</td>
                    <td className="px-4 py-3">
                      {lead.source && (
                        <span className="badge text-[10px] text-white" style={{ backgroundColor: lead.source.color || '#6E6259' }}>
                          {lead.source.name}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {lead.stage && (
                        <span className="badge text-[10px] text-white" style={{ backgroundColor: lead.stage.color }}>
                          {lead.stage.name}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {lead.assignee ? (
                        <div className="flex items-center gap-2">
                          <Avatar name={lead.assignee.full_name} size="sm" />
                          <span className="text-sm text-brand-gray-400">{lead.assignee.full_name.split(' ')[0]}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-brand-gray-300">Não atribuído</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-brand-gray-400">
                      {lead.value > 0 ? formatCurrency(lead.value) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      {lead.last_interaction_at ? (
                        <span className={cn('badge text-[10px]', urgencyColors[urgency] || 'text-brand-gray-300')}>
                          {timeAgo(lead.last_interaction_at)}
                        </span>
                      ) : <span className="text-xs text-brand-gray-300">Nunca</span>}
                    </td>
                    <td className="px-4 py-3 text-xs text-brand-gray-300">{timeAgo(lead.created_at)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-brand-gray-100 text-xs text-brand-gray-300">
          {leads.length} leads encontrados
        </div>
      </div>

      {selectedLead && (
        <LeadDrawer
          lead={selectedLead}
          open={!!selectedLead}
          onClose={() => setSelectedLead(null)}
          stages={stages}
          sellers={sellers}
          onUpdate={() => { fetchData(); setSelectedLead(null) }}
        />
      )}

      <NewLeadModal
        open={showNewLead}
        onClose={() => setShowNewLead(false)}
        stages={stages}
        sources={sources}
        sellers={sellers}
        onSuccess={fetchData}
      />
    </div>
  )
}

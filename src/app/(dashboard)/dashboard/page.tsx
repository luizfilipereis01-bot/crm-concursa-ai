export const dynamic = 'force-dynamic'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { StatsCard } from '@/components/dashboard/StatsCard'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatDate, timeAgo } from '@/lib/utils'
import {
  Users, TrendingUp, DollarSign, Clock,
  Circle
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, FunnelChart, Funnel, LabelList
} from 'recharts'
import { DashboardCharts } from '@/components/dashboard/DashboardCharts'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (profile?.role !== 'gerente') redirect('/funil')

  // Fetch stats
  const [
    { data: leads },
    { data: stages },
    { data: sellers },
    { data: sources },
  ] = await Promise.all([
    supabase.from('leads').select('*, source:lead_sources(*), stage:funnel_stages(*), assignee:profiles(*)'),
    supabase.from('funnel_stages').select('*').order('position'),
    supabase.from('profiles').select('*').eq('role', 'vendedor').order('full_name'),
    supabase.from('lead_sources').select('*').eq('is_active', true),
  ])

  const allLeads = leads || []
  const wonStage = (stages || []).find(s => s.is_won)
  const convertedLeads = wonStage ? allLeads.filter(l => l.stage_id === wonStage.id) : []
  const conversionRate = allLeads.length > 0 ? Math.round((convertedLeads.length / allLeads.length) * 100) : 0
  const totalValue = convertedLeads.reduce((sum, l) => sum + (l.value || 0), 0)
  const avgTicket = convertedLeads.length > 0 ? totalValue / convertedLeads.length : 0

  // Leads by stage for funnel chart
  const funnelData = (stages || []).map(stage => ({
    name: stage.name,
    count: allLeads.filter(l => l.stage_id === stage.id).length,
    value: allLeads.filter(l => l.stage_id === stage.id).reduce((s, l) => s + (l.value || 0), 0),
    color: stage.color,
  }))

  // Leads by source
  const sourceData = (sources || []).map(source => ({
    name: source.name,
    count: allLeads.filter(l => l.source_id === source.id).length,
    color: source.color || '#6E6259',
  })).filter(s => s.count > 0)

  // Seller performance
  const sellerData = (sellers || []).map(seller => {
    const sellerLeads = allLeads.filter(l => l.assigned_to === seller.id)
    const converted = sellerLeads.filter(l => l.stage_id === wonStage?.id)
    return {
      name: seller.full_name.split(' ')[0],
      fullName: seller.full_name,
      leads: sellerLeads.length,
      converted: converted.length,
      rate: sellerLeads.length > 0 ? Math.round((converted.length / sellerLeads.length) * 100) : 0,
      isOnline: seller.is_online,
    }
  })

  const recentLeads = allLeads.slice(0, 10)

  return (
    <div className="p-6 space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <StatsCard
          title="Total de Leads"
          value={allLeads.length}
          subtitle="Este mês"
          icon={Users}
          color="yellow"
          trend={{ value: 12, label: 'vs mês anterior' }}
        />
        <StatsCard
          title="Taxa de Conversão"
          value={`${conversionRate}%`}
          subtitle={`${convertedLeads.length} leads convertidos`}
          icon={TrendingUp}
          color="green"
          trend={{ value: 3, label: 'vs mês anterior' }}
        />
        <StatsCard
          title="Ticket Médio"
          value={formatCurrency(avgTicket)}
          subtitle="Por lead convertido"
          icon={DollarSign}
          color="orange"
        />
        <StatsCard
          title="Tempo Médio"
          value="8 dias"
          subtitle="Para conversão"
          icon={Clock}
          color="gray"
        />
      </div>

      {/* Charts Row */}
      <DashboardCharts
        funnelData={funnelData}
        sourceData={sourceData}
        sellerData={sellerData}
      />

      {/* Bottom Row */}
      <div className="grid grid-cols-3 gap-6">
        {/* Sellers status */}
        <div className="card p-5">
          <h3 className="section-title mb-4">Equipe de Vendas</h3>
          <div className="space-y-3">
            {(sellers || []).map(seller => {
              const activeLeads = allLeads.filter(l => l.assigned_to === seller.id && !wonStage || 
                (l.assigned_to === seller.id && l.stage_id !== wonStage?.id)).length
              return (
                <div key={seller.id} className="flex items-center gap-3">
                  <div className="relative">
                    <Avatar name={seller.full_name} size="md" />
                    <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${
                      seller.is_online ? 'bg-green-400' : 'bg-brand-gray-300'
                    }`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-brand-gray-400 truncate">{seller.full_name}</p>
                    <p className="text-xs text-brand-gray-300">{activeLeads} leads ativos</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    seller.is_online 
                      ? 'bg-green-50 text-green-600' 
                      : 'bg-brand-gray-100 text-brand-gray-300'
                  }`}>
                    {seller.is_online ? 'Online' : 'Offline'}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Recent leads */}
        <div className="card p-5 col-span-2">
          <h3 className="section-title mb-4">Leads Recentes</h3>
          <div className="space-y-2.5">
            {recentLeads.map((lead: Record<string, unknown>) => (
              <div key={String(lead.id)} className="flex items-center gap-3 py-2 border-b border-brand-gray-100 last:border-0">
                <Avatar name={String(lead.name)} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-brand-gray-400 truncate">{String(lead.name)}</p>
                  <p className="text-xs text-brand-gray-300">
                    {(lead.assignee as Record<string, string>)?.full_name || 'Não atribuído'}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {!!lead.source && (
                    <span className="badge bg-blue-50 text-blue-600 text-[10px]">
                      {(lead.source as Record<string, string>).name}
                    </span>
                  )}
                  {!!lead.stage && (
                    <span
                      className="badge text-[10px] text-white"
                      style={{ backgroundColor: (lead.stage as Record<string, string>).color }}
                    >
                      {(lead.stage as Record<string, string>).name}
                    </span>
                  )}
                  <span className="text-xs text-brand-gray-300">
                    {timeAgo(String(lead.created_at))}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

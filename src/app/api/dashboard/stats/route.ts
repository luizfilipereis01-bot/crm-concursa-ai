import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  const supabase = await createClient()

  const [leadsRes, stagesRes, sourcesRes] = await Promise.all([
    supabase.from('leads').select('stage_id, source_id, value'),
    supabase.from('funnel_stages').select('*').order('position'),
    supabase.from('lead_sources').select('*').eq('is_active', true),
  ])

  const leads = leadsRes.data || []
  const stages = stagesRes.data || []
  const sources = sourcesRes.data || []

  const wonStage = stages.find((s: Record<string, unknown>) => s.is_won)
  const converted = leads.filter((l: Record<string, unknown>) => l.stage_id === wonStage?.id)
  const totalValue = converted.reduce((sum: number, l: Record<string, unknown>) => sum + ((l.value as number) || 0), 0)

  return NextResponse.json({
    totalLeads: leads.length,
    convertedLeads: converted.length,
    conversionRate: leads.length > 0 ? Math.round((converted.length / leads.length) * 100) : 0,
    averageTicket: converted.length > 0 ? totalValue / converted.length : 0,
    leadsByStage: stages.map((s: Record<string, unknown>) => ({
      stage: s.name,
      count: leads.filter((l: Record<string, unknown>) => l.stage_id === s.id).length,
      color: s.color,
    })),
    leadsBySource: sources.map((s: Record<string, unknown>) => ({
      source: s.name,
      count: leads.filter((l: Record<string, unknown>) => l.source_id === s.id).length,
      color: s.color,
    })),
  })
}

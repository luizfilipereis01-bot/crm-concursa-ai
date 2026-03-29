'use client'
import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import type { Lead } from '@/types'

export function useLeads(filters?: {
  assignedTo?: string
  sourceId?: string
  stageId?: string
  search?: string
}) {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchLeads = async () => {
    let query = supabase
      .from('leads')
      .select(`
        *,
        source:lead_sources(*),
        stage:funnel_stages(*),
        assignee:profiles(*)
      `)
      .order('created_at', { ascending: false })

    if (filters?.assignedTo) query = query.eq('assigned_to', filters.assignedTo)
    if (filters?.sourceId) query = query.eq('source_id', filters.sourceId)
    if (filters?.stageId) query = query.eq('stage_id', filters.stageId)
    if (filters?.search) {
      query = query.or(`name.ilike.%${filters.search}%,phone.ilike.%${filters.search}%`)
    }

    const { data, error } = await query
    if (!error && data) setLeads(data as Lead[])
    setLoading(false)
  }

  useEffect(() => { fetchLeads() }, [filters?.assignedTo, filters?.sourceId, filters?.stageId, filters?.search])

  return { leads, loading, refetch: fetchLeads }
}

export function useFunnelLeads() {
  const [leadsByStage, setLeadsByStage] = useState<Record<string, Lead[]>>({})
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchLeads = async () => {
    const { data, error } = await supabase
      .from('leads')
      .select(`
        *,
        source:lead_sources(*),
        stage:funnel_stages(*),
        assignee:profiles(*)
      `)
      .order('created_at', { ascending: false })

    if (!error && data) {
      const grouped: Record<string, Lead[]> = {}
      for (const lead of data as Lead[]) {
        const stageId = lead.stage_id || 'unassigned'
        if (!grouped[stageId]) grouped[stageId] = []
        grouped[stageId].push(lead)
      }
      setLeadsByStage(grouped)
    }
    setLoading(false)
  }

  useEffect(() => { fetchLeads() }, [])

  return { leadsByStage, loading, refetch: fetchLeads }
}

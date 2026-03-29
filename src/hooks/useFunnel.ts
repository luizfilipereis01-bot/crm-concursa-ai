'use client'
import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import type { FunnelStage } from '@/types'

export function useFunnelStages() {
  const [stages, setStages] = useState<FunnelStage[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchStages = async () => {
    const { data } = await supabase
      .from('funnel_stages')
      .select('*')
      .order('position')

    if (data) setStages(data)
    setLoading(false)
  }

  useEffect(() => { fetchStages() }, [])

  return { stages, loading, refetch: fetchStages }
}

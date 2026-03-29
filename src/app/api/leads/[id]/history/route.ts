import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('lead_history')
    .select('*, from_stage:funnel_stages!from_stage_id(*), to_stage:funnel_stages!to_stage_id(*), mover:profiles!moved_by(*)')
    .eq('lead_id', params.id)
    .order('created_at', { ascending: false })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

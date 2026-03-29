import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { searchParams } = request.nextUrl
  const stageId = searchParams.get('stage_id')
  const assignedTo = searchParams.get('assigned_to')
  const sourceId = searchParams.get('source_id')
  const search = searchParams.get('search')

  let query = supabase
    .from('leads')
    .select('*, source:lead_sources(*), stage:funnel_stages(*), assignee:profiles(*)')
    .order('created_at', { ascending: false })

  if (stageId) query = query.eq('stage_id', stageId)
  if (assignedTo) query = query.eq('assigned_to', assignedTo)
  if (sourceId) query = query.eq('source_id', sourceId)
  if (search) query = query.or(`name.ilike.%${search}%,phone.ilike.%${search}%`)

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const body = await request.json()
  const { data, error } = await supabase.from('leads').insert(body).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}

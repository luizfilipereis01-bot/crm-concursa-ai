import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

// Public webhook endpoint — authenticated by token, no user session required
export async function POST(
  request: NextRequest,
  { params }: { params: { token: string } }
) {
  const { token } = params

  // Use service role for webhook processing
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  // Validate token
  const { data: source, error: sourceError } = await supabase
    .from('lead_sources')
    .select('*')
    .eq('webhook_token', token)
    .eq('is_active', true)
    .single()

  if (sourceError || !source) {
    return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Body inválido' }, { status: 400 })
  }

  const { name, phone, email, metadata } = body as {
    name?: string
    phone?: string
    email?: string
    metadata?: Record<string, unknown>
  }

  if (!name || !phone) {
    return NextResponse.json({ error: 'name e phone são obrigatórios' }, { status: 400 })
  }

  // Get first funnel stage
  const { data: firstStage } = await supabase
    .from('funnel_stages')
    .select('*')
    .order('position')
    .limit(1)
    .single()

  // Get distribution rule
  const { data: rule } = await supabase
    .from('lead_distribution_rules')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  let assignedTo: string | null = null

  // Round robin distribution
  if (!rule || rule.mode === 'round_robin') {
    const { data: onlineSellers } = await supabase
      .from('profiles')
      .select('id')
      .eq('role', 'vendedor')
      .eq('is_online', true)

    if (onlineSellers && onlineSellers.length > 0) {
      // Get lead counts per seller
      const { data: leadCounts } = await supabase
        .from('leads')
        .select('assigned_to')
        .in('assigned_to', onlineSellers.map(s => s.id))

      const countMap: Record<string, number> = {}
      for (const seller of onlineSellers) countMap[seller.id] = 0
      for (const l of leadCounts || []) {
        if (l.assigned_to) countMap[l.assigned_to] = (countMap[l.assigned_to] || 0) + 1
      }

      // Assign to seller with fewest leads
      assignedTo = Object.entries(countMap).sort((a, b) => a[1] - b[1])[0]?.[0] || null
    }
  } else if (rule.mode === 'by_source') {
    const { data: sourceRule } = await supabase
      .from('lead_distribution_rules')
      .select('*')
      .eq('source_id', source.id)
      .single()
    assignedTo = sourceRule?.assigned_to || null
  }

  // Create lead
  const { data: lead, error: leadError } = await supabase
    .from('leads')
    .insert({
      name,
      phone,
      email: email || null,
      source_id: source.id,
      stage_id: firstStage?.id || null,
      assigned_to: assignedTo,
      metadata: metadata || {},
      last_interaction_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (leadError) {
    return NextResponse.json({ error: 'Erro ao criar lead' }, { status: 500 })
  }

  return NextResponse.json({ success: true, lead_id: lead.id }, { status: 201 })
}

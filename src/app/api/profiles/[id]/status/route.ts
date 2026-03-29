import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.id !== params.id) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const { is_online } = await request.json()
  const { error } = await supabase.from('profiles').update({
    is_online,
    last_seen_at: is_online ? null : new Date().toISOString(),
  }).eq('id', params.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}

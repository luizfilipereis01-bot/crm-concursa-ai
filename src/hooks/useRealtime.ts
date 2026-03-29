'use client'
import { createClient } from '@/lib/supabase/client'
import { useEffect } from 'react'

type RealtimeCallback = (payload: Record<string, unknown>) => void

export function useLeadsRealtime(onInsert?: RealtimeCallback, onUpdate?: RealtimeCallback) {
  const supabase = createClient()

  useEffect(() => {
    const channel = supabase
      .channel('leads-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'leads' }, (payload) => {
        onInsert?.(payload as Record<string, unknown>)
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'leads' }, (payload) => {
        onUpdate?.(payload as Record<string, unknown>)
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [onInsert, onUpdate])
}

export function useProfilesRealtime(onUpdate?: RealtimeCallback) {
  const supabase = createClient()

  useEffect(() => {
    const channel = supabase
      .channel('profiles-changes')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'profiles' }, (payload) => {
        onUpdate?.(payload as Record<string, unknown>)
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [onUpdate])
}

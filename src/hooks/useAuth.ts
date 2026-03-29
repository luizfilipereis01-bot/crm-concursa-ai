'use client'
import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import type { Profile } from '@/types'

export function useAuth() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setLoading(false); return }

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      setProfile(data)
      setLoading(false)
    }

    fetchProfile()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) { setProfile(null); setLoading(false) }
      else fetchProfile()
    })

    return () => subscription.unsubscribe()
  }, [])

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  const toggleOnlineStatus = async (isOnline: boolean) => {
    if (!profile) return
    const { error } = await supabase
      .from('profiles')
      .update({ is_online: isOnline, last_seen_at: isOnline ? null : new Date().toISOString() })
      .eq('id', profile.id)
    if (!error) setProfile(prev => prev ? { ...prev, is_online: isOnline } : null)
  }

  return { profile, loading, signOut, toggleOnlineStatus }
}

'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/hooks/useAuth'
import { Profile } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Avatar } from '@/components/ui/avatar'
import { formatCurrency } from '@/lib/utils'
import { User, Lock, TrendingUp, Clock, Users } from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils'

export default function PerfilPage() {
  const { profile, toggleOnlineStatus } = useAuth()
  const [stats, setStats] = useState({ activeLeads: 0, convertedMonth: 0, avgResponse: '—' })
  const [password, setPassword] = useState({ current: '', new: '', confirm: '' })
  const [loadingPw, setLoadingPw] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (!profile) return
    const fetchStats = async () => {
      const { data: leads } = await supabase
        .from('leads')
        .select('*, stage:funnel_stages(*)')
        .eq('assigned_to', profile.id)

      const { data: wonStage } = await supabase.from('funnel_stages').select('*').eq('is_won', true).single()

      const active = (leads || []).filter(l => l.stage_id !== wonStage?.id && !l.stage?.is_lost).length
      const now = new Date()
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
      const converted = (leads || []).filter(l =>
        l.stage_id === wonStage?.id &&
        new Date(l.updated_at) >= monthStart
      ).length

      setStats({ activeLeads: active, convertedMonth: converted, avgResponse: '2h 30min' })
    }
    fetchStats()
  }, [profile])

  const changePassword = async () => {
    if (password.new !== password.confirm) {
      toast.error('As senhas não coincidem')
      return
    }
    if (password.new.length < 6) {
      toast.error('A senha deve ter pelo menos 6 caracteres')
      return
    }
    setLoadingPw(true)
    const { error } = await supabase.auth.updateUser({ password: password.new })
    if (error) toast.error('Erro ao alterar senha')
    else {
      toast.success('Senha alterada com sucesso')
      setPassword({ current: '', new: '', confirm: '' })
    }
    setLoadingPw(false)
  }

  if (!profile) return (
    <div className="p-6 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-brand-yellow-200 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="p-6 max-w-2xl space-y-6">
      <h1 className="page-header">Meu Perfil</h1>

      {/* Profile card */}
      <div className="card p-6">
        <div className="flex items-center gap-4 mb-6">
          <Avatar name={profile.full_name} size="lg" />
          <div>
            <h2 className="text-xl font-bold text-brand-gray-400">{profile.full_name}</h2>
            <p className="text-brand-gray-300 text-sm">{profile.email}</p>
            <span className="badge bg-brand-gray-100 text-brand-gray-300 text-xs mt-1 capitalize">
              {profile.role}
            </span>
          </div>
        </div>

        {/* Online status toggle (vendedores) */}
        {profile.role === 'vendedor' && (
          <div className="flex items-center justify-between p-4 bg-brand-gray-100/50 rounded-[8px]">
            <div className="flex items-center gap-3">
              <span className={cn('w-3 h-3 rounded-full', profile.is_online ? 'bg-green-400' : 'bg-brand-gray-300')} />
              <div>
                <p className="text-sm font-medium text-brand-gray-400">
                  {profile.is_online ? 'Online — recebendo leads' : 'Offline'}
                </p>
                <p className="text-xs text-brand-gray-300">
                  {profile.is_online ? 'Você está disponível para receber novos leads' : 'Você não receberá novos leads automaticamente'}
                </p>
              </div>
            </div>
            <Switch
              checked={profile.is_online}
              onCheckedChange={toggleOnlineStatus}
            />
          </div>
        )}
      </div>

      {/* Stats */}
      {profile.role === 'vendedor' && (
        <div className="card p-5">
          <h2 className="section-title mb-4">Minhas Estatísticas</h2>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-brand-gray-100/50 rounded-[8px]">
              <div className="w-8 h-8 bg-brand-yellow-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <Users className="w-4 h-4 text-brand-yellow-400" />
              </div>
              <p className="text-2xl font-bold text-brand-gray-400">{stats.activeLeads}</p>
              <p className="text-xs text-brand-gray-300 mt-0.5">Leads ativos</p>
            </div>
            <div className="text-center p-4 bg-brand-gray-100/50 rounded-[8px]">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <TrendingUp className="w-4 h-4 text-green-600" />
              </div>
              <p className="text-2xl font-bold text-brand-gray-400">{stats.convertedMonth}</p>
              <p className="text-xs text-brand-gray-300 mt-0.5">Convertidos no mês</p>
            </div>
            <div className="text-center p-4 bg-brand-gray-100/50 rounded-[8px]">
              <div className="w-8 h-8 bg-brand-orange-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <Clock className="w-4 h-4 text-brand-orange-300" />
              </div>
              <p className="text-xl font-bold text-brand-gray-400">{stats.avgResponse}</p>
              <p className="text-xs text-brand-gray-300 mt-0.5">Tempo médio de resposta</p>
            </div>
          </div>
        </div>
      )}

      {/* Change password */}
      <div className="card p-5">
        <h2 className="section-title mb-4 flex items-center gap-2">
          <Lock className="w-4 h-4" />
          Alterar Senha
        </h2>
        <div className="space-y-3 max-w-sm">
          <div>
            <label className="text-sm font-medium text-brand-gray-400 mb-1 block">Nova senha</label>
            <Input
              type="password"
              placeholder="••••••••"
              value={password.new}
              onChange={e => setPassword(p => ({ ...p, new: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-brand-gray-400 mb-1 block">Confirmar nova senha</label>
            <Input
              type="password"
              placeholder="••••••••"
              value={password.confirm}
              onChange={e => setPassword(p => ({ ...p, confirm: e.target.value }))}
            />
          </div>
          <Button onClick={changePassword} disabled={loadingPw || !password.new}>
            {loadingPw ? 'Alterando...' : 'Alterar Senha'}
          </Button>
        </div>
      </div>
    </div>
  )
}

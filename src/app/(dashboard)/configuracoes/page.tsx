'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { FunnelStage, LeadSource, Profile, LeadDistributionRule } from '@/types'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Avatar } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  GripVertical, Plus, Edit2, Trash2, Copy, Check,
  Users, Layers, Globe, Shuffle, Circle
} from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils'

export default function ConfiguracoesPage() {
  const [stages, setStages] = useState<FunnelStage[]>([])
  const [sources, setSources] = useState<LeadSource[]>([])
  const [sellers, setSellers] = useState<Profile[]>([])
  const [rule, setRule] = useState<LeadDistributionRule | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    fetchAll()
  }, [])

  const fetchAll = async () => {
    const [stagesRes, sourcesRes, sellersRes, ruleRes] = await Promise.all([
      supabase.from('funnel_stages').select('*').order('position'),
      supabase.from('lead_sources').select('*').order('created_at'),
      supabase.from('profiles').select('*').eq('role', 'vendedor').order('full_name'),
      supabase.from('lead_distribution_rules').select('*').single(),
    ])
    setStages(stagesRes.data || [])
    setSources(sourcesRes.data || [])
    setSellers(sellersRes.data || [])
    setRule(ruleRes.data)
    setLoading(false)
  }

  return (
    <div className="p-6">
      <h1 className="page-header mb-6">Configurações</h1>
      <Tabs defaultValue="funil">
        <TabsList className="mb-6">
          <TabsTrigger value="funil"><Layers className="w-3.5 h-3.5 mr-1.5" />Funil</TabsTrigger>
          <TabsTrigger value="fontes"><Globe className="w-3.5 h-3.5 mr-1.5" />Fontes</TabsTrigger>
          <TabsTrigger value="equipe"><Users className="w-3.5 h-3.5 mr-1.5" />Equipe</TabsTrigger>
          <TabsTrigger value="distribuicao"><Shuffle className="w-3.5 h-3.5 mr-1.5" />Distribuição</TabsTrigger>
        </TabsList>

        <TabsContent value="funil">
          <FunnelConfig stages={stages} onUpdate={fetchAll} />
        </TabsContent>
        <TabsContent value="fontes">
          <SourcesConfig sources={sources} onUpdate={fetchAll} />
        </TabsContent>
        <TabsContent value="equipe">
          <TeamConfig sellers={sellers} onUpdate={fetchAll} />
        </TabsContent>
        <TabsContent value="distribuicao">
          <DistributionConfig rule={rule} sellers={sellers} sources={sources} onUpdate={fetchAll} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

// ---- Funnel Config ----
function FunnelConfig({ stages, onUpdate }: { stages: FunnelStage[]; onUpdate: () => void }) {
  const [editing, setEditing] = useState<FunnelStage | null>(null)
  const [showNew, setShowNew] = useState(false)
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState('#6E6259')
  const supabase = createClient()

  const saveStage = async () => {
    if (!newName) return
    if (editing) {
      await supabase.from('funnel_stages').update({ name: newName, color: newColor }).eq('id', editing.id)
      toast.success('Etapa atualizada')
    } else {
      const maxPos = Math.max(...stages.map(s => s.position), 0)
      await supabase.from('funnel_stages').insert({ name: newName, color: newColor, position: maxPos + 1 })
      toast.success('Etapa criada')
    }
    setEditing(null); setShowNew(false); setNewName(''); setNewColor('#6E6259')
    onUpdate()
  }

  const deleteStage = async (id: string) => {
    const { count } = await supabase.from('leads').select('*', { count: 'exact', head: true }).eq('stage_id', id)
    if (count && count > 0) {
      toast.error('Esta etapa possui leads. Mova-os antes de excluir.')
      return
    }
    await supabase.from('funnel_stages').delete().eq('id', id)
    toast.success('Etapa removida')
    onUpdate()
  }

  return (
    <div className="card p-5 max-w-2xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="section-title">Etapas do Funil</h2>
        <Button size="sm" onClick={() => { setShowNew(true); setEditing(null); setNewName(''); }}>
          <Plus className="w-4 h-4" /> Nova Etapa
        </Button>
      </div>

      <div className="space-y-2">
        {stages.map(stage => (
          <div key={stage.id} className="flex items-center gap-3 p-3 border border-brand-gray-200 rounded-[8px] bg-white hover:border-brand-gray-300 transition-colors">
            <GripVertical className="w-4 h-4 text-brand-gray-300 cursor-grab" />
            <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: stage.color }} />
            <span className="flex-1 text-sm font-medium text-brand-gray-400">{stage.name}</span>
            <div className="flex items-center gap-2">
              {stage.is_won && <span className="badge bg-green-100 text-green-600 text-[10px]">Ganho</span>}
              {stage.is_lost && <span className="badge bg-red-100 text-red-600 text-[10px]">Perdido</span>}
              <span className="text-xs text-brand-gray-300">#{stage.position}</span>
              <button onClick={() => { setEditing(stage); setShowNew(true); setNewName(stage.name); setNewColor(stage.color) }} className="text-brand-gray-300 hover:text-brand-gray-400 p-1">
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              {!stage.is_won && !stage.is_lost && (
                <button onClick={() => deleteStage(stage.id)} className="text-brand-orange-300 hover:text-brand-orange-400 p-1">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <Dialog open={showNew} onOpenChange={v => { setShowNew(v); if (!v) setEditing(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar Etapa' : 'Nova Etapa'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-brand-gray-400 mb-1 block">Nome</label>
              <Input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Ex: Proposta Enviada" />
            </div>
            <div>
              <label className="text-sm font-medium text-brand-gray-400 mb-1 block">Cor</label>
              <div className="flex items-center gap-3">
                <input type="color" value={newColor} onChange={e => setNewColor(e.target.value)} className="w-10 h-10 rounded-[6px] border border-brand-gray-200 cursor-pointer" />
                <Input value={newColor} onChange={e => setNewColor(e.target.value)} className="flex-1" />
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => { setShowNew(false); setEditing(null) }} className="flex-1">Cancelar</Button>
              <Button onClick={saveStage} className="flex-1">Salvar</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ---- Sources Config ----
function SourcesConfig({ sources, onUpdate }: { sources: LeadSource[]; onUpdate: () => void }) {
  const [showNew, setShowNew] = useState(false)
  const [editing, setEditing] = useState<LeadSource | null>(null)
  const [form, setForm] = useState({ name: '', color: '#1877F2', icon: 'globe' })
  const [copied, setCopied] = useState<string | null>(null)
  const supabase = createClient()

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://seudominio.com'

  const saveSource = async () => {
    if (editing) {
      await supabase.from('lead_sources').update({ name: form.name, color: form.color, icon: form.icon }).eq('id', editing.id)
      toast.success('Fonte atualizada')
    } else {
      await supabase.from('lead_sources').insert({ name: form.name, color: form.color, icon: form.icon })
      toast.success('Fonte criada')
    }
    setShowNew(false); setEditing(null); setForm({ name: '', color: '#1877F2', icon: 'globe' })
    onUpdate()
  }

  const copyWebhook = (token: string) => {
    navigator.clipboard.writeText(`${appUrl}/api/webhooks/leads/${token}`)
    setCopied(token)
    setTimeout(() => setCopied(null), 2000)
    toast.success('URL copiada!')
  }

  return (
    <div className="card p-5 max-w-2xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="section-title">Fontes de Leads</h2>
        <Button size="sm" onClick={() => { setShowNew(true); setEditing(null); setForm({ name: '', color: '#1877F2', icon: 'globe' }) }}>
          <Plus className="w-4 h-4" /> Nova Fonte
        </Button>
      </div>

      <div className="space-y-3">
        {sources.map(source => (
          <div key={source.id} className="p-4 border border-brand-gray-200 rounded-[8px] bg-white">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: source.color || '#6E6259' }} />
                <span className="text-sm font-medium text-brand-gray-400">{source.name}</span>
                <span className={cn('badge text-[10px]', source.is_active ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600')}>
                  {source.is_active ? 'Ativo' : 'Inativo'}
                </span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => { setEditing(source); setShowNew(true); setForm({ name: source.name, color: source.color || '#1877F2', icon: source.icon || 'globe' }) }} className="text-brand-gray-300 hover:text-brand-gray-400 p-1">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="bg-brand-gray-100/50 rounded-[6px] p-2 flex items-center gap-2">
              <code className="text-xs text-brand-gray-300 flex-1 truncate">
                {appUrl}/api/webhooks/leads/{source.webhook_token}
              </code>
              <button onClick={() => copyWebhook(source.webhook_token)} className="text-brand-gray-300 hover:text-brand-gray-400 transition-colors">
                {copied === source.webhook_token ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Webhook format info */}
      <div className="mt-4 p-4 bg-brand-gray-100/50 rounded-[8px] border border-brand-gray-200">
        <h4 className="text-xs font-semibold text-brand-gray-400 mb-2">Formato esperado do webhook (POST):</h4>
        <pre className="text-xs text-brand-gray-300 overflow-x-auto">{`{
  "name": "João Silva",
  "phone": "+5511999999999",
  "email": "joao@email.com",
  "metadata": {
    "utm_source": "meta",
    "utm_campaign": "campanha_marco",
    "ad_name": "Anúncio 1"
  }
}`}</pre>
      </div>

      <Dialog open={showNew} onOpenChange={v => { setShowNew(v); if (!v) setEditing(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar Fonte' : 'Nova Fonte'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-brand-gray-400 mb-1 block">Nome</label>
              <Input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Ex: Meta Ads" />
            </div>
            <div>
              <label className="text-sm font-medium text-brand-gray-400 mb-1 block">Cor</label>
              <div className="flex items-center gap-3">
                <input type="color" value={form.color} onChange={e => setForm(p => ({ ...p, color: e.target.value }))} className="w-10 h-10 rounded-[6px] border border-brand-gray-200 cursor-pointer" />
                <Input value={form.color} onChange={e => setForm(p => ({ ...p, color: e.target.value }))} className="flex-1" />
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setShowNew(false)} className="flex-1">Cancelar</Button>
              <Button onClick={saveSource} className="flex-1">Salvar</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ---- Team Config ----
function TeamConfig({ sellers, onUpdate }: { sellers: Profile[]; onUpdate: () => void }) {
  const [showNew, setShowNew] = useState(false)
  const [form, setForm] = useState({ full_name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const createSeller = async () => {
    if (!form.email || !form.password || !form.full_name) return
    setLoading(true)
    // Create user via API route (needs service role)
    const res = await fetch('/api/profiles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name: form.full_name, email: form.email, password: form.password, role: 'vendedor' }),
    })
    if (res.ok) {
      toast.success('Vendedor criado!')
      setShowNew(false); setForm({ full_name: '', email: '', password: '' })
      onUpdate()
    } else {
      const err = await res.json()
      toast.error(err.error || 'Erro ao criar vendedor')
    }
    setLoading(false)
  }

  return (
    <div className="card p-5 max-w-2xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="section-title">Equipe de Vendas</h2>
        <Button size="sm" onClick={() => setShowNew(true)}>
          <Plus className="w-4 h-4" /> Adicionar Vendedor
        </Button>
      </div>

      <div className="space-y-3">
        {sellers.map(seller => (
          <div key={seller.id} className="flex items-center gap-4 p-4 border border-brand-gray-200 rounded-[8px] bg-white">
            <div className="relative">
              <Avatar name={seller.full_name} size="md" />
              <span className={cn('absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white', seller.is_online ? 'bg-green-400' : 'bg-brand-gray-300')} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-brand-gray-400">{seller.full_name}</p>
              <p className="text-xs text-brand-gray-300">{seller.email}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={cn('badge text-[10px]', seller.is_online ? 'bg-green-50 text-green-600' : 'bg-brand-gray-100 text-brand-gray-300')}>
                {seller.is_online ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={showNew} onOpenChange={setShowNew}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar Vendedor</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-brand-gray-400 mb-1 block">Nome completo</label>
              <Input value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))} placeholder="Nome do vendedor" />
            </div>
            <div>
              <label className="text-sm font-medium text-brand-gray-400 mb-1 block">E-mail</label>
              <Input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="email@concursa.ai" />
            </div>
            <div>
              <label className="text-sm font-medium text-brand-gray-400 mb-1 block">Senha inicial</label>
              <Input type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} placeholder="Mínimo 6 caracteres" />
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setShowNew(false)} className="flex-1">Cancelar</Button>
              <Button onClick={createSeller} disabled={loading} className="flex-1">{loading ? 'Criando...' : 'Criar Conta'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ---- Distribution Config ----
function DistributionConfig({ rule, sellers, sources, onUpdate }: {
  rule: LeadDistributionRule | null;
  sellers: Profile[];
  sources: LeadSource[];
  onUpdate: () => void;
}) {
  const [mode, setMode] = useState<string>(rule?.mode || 'round_robin')
  const [onlineOnly, setOnlineOnly] = useState(true)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const save = async () => {
    setLoading(true)
    if (rule) {
      await supabase.from('lead_distribution_rules').update({ mode }).eq('id', rule.id)
    } else {
      await supabase.from('lead_distribution_rules').insert({ mode })
    }
    toast.success('Configuração salva')
    setLoading(false)
    onUpdate()
  }

  const modes = [
    { id: 'round_robin', label: 'Round Robin', desc: 'Distribui automaticamente em rodízio entre os vendedores online' },
    { id: 'manual', label: 'Manual', desc: 'Leads entram sem atribuição. O gerente distribui manualmente' },
    { id: 'by_source', label: 'Por Fonte', desc: 'Cada fonte tem um vendedor fixo' },
  ]

  return (
    <div className="card p-5 max-w-2xl">
      <h2 className="section-title mb-4">Distribuição de Leads</h2>
      <div className="space-y-3 mb-6">
        {modes.map(m => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={cn(
              'w-full flex items-start gap-3 p-4 rounded-[8px] border transition-colors text-left',
              mode === m.id
                ? 'border-brand-yellow-200 bg-brand-yellow-100/20'
                : 'border-brand-gray-200 bg-white hover:border-brand-gray-300'
            )}
          >
            <div className={cn('w-4 h-4 rounded-full border-2 mt-0.5 flex-shrink-0 flex items-center justify-center', mode === m.id ? 'border-brand-yellow-300' : 'border-brand-gray-300')}>
              {mode === m.id && <div className="w-2 h-2 rounded-full bg-brand-yellow-300" />}
            </div>
            <div>
              <p className="text-sm font-semibold text-brand-gray-400">{m.label}</p>
              <p className="text-xs text-brand-gray-300 mt-0.5">{m.desc}</p>
            </div>
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between p-4 bg-brand-gray-100/50 rounded-[8px] mb-6">
        <div>
          <p className="text-sm font-medium text-brand-gray-400">Distribuir apenas para vendedores online</p>
          <p className="text-xs text-brand-gray-300 mt-0.5">Se nenhum online, lead fica sem atribuição</p>
        </div>
        <Switch checked={onlineOnly} onCheckedChange={setOnlineOnly} />
      </div>

      <Button onClick={save} disabled={loading} className="w-full">
        {loading ? 'Salvando...' : 'Salvar Configuração'}
      </Button>
    </div>
  )
}

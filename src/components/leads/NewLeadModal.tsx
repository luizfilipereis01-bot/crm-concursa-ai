'use client'
import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FunnelStage, LeadSource, Profile } from '@/types'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'

interface NewLeadModalProps {
  open: boolean
  onClose: () => void
  stages: FunnelStage[]
  sources: LeadSource[]
  sellers: Profile[]
  onSuccess: () => void
}

export function NewLeadModal({ open, onClose, stages, sources, sellers, onSuccess }: NewLeadModalProps) {
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    source_id: '',
    stage_id: stages[0]?.id || '',
    assigned_to: '',
    value: '',
    notes: '',
  })
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.phone) return

    setLoading(true)
    const { error } = await supabase.from('leads').insert({
      name: form.name,
      phone: form.phone,
      email: form.email || null,
      source_id: form.source_id || null,
      stage_id: form.stage_id || stages[0]?.id,
      assigned_to: form.assigned_to || null,
      value: parseFloat(form.value) || 0,
      notes: form.notes || null,
      last_interaction_at: new Date().toISOString(),
    })

    if (error) {
      toast.error('Erro ao criar lead')
    } else {
      toast.success('Lead criado com sucesso!')
      setForm({ name: '', phone: '', email: '', source_id: '', stage_id: stages[0]?.id || '', assigned_to: '', value: '', notes: '' })
      onSuccess()
      onClose()
    }
    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Novo Lead</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-brand-gray-400 mb-1">Nome *</label>
            <Input placeholder="Nome completo" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-gray-400 mb-1">WhatsApp *</label>
            <Input placeholder="+55 11 99999-9999" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-gray-400 mb-1">E-mail</label>
            <Input type="email" placeholder="email@exemplo.com" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-brand-gray-400 mb-1">Etapa</label>
              <Select value={form.stage_id} onValueChange={v => setForm(p => ({ ...p, stage_id: v }))}>
                <SelectTrigger><SelectValue placeholder="Etapa" /></SelectTrigger>
                <SelectContent>
                  {stages.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-brand-gray-400 mb-1">Fonte</label>
              <Select value={form.source_id} onValueChange={v => setForm(p => ({ ...p, source_id: v }))}>
                <SelectTrigger><SelectValue placeholder="Fonte" /></SelectTrigger>
                <SelectContent>
                  {sources.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-brand-gray-400 mb-1">Vendedor</label>
              <Select value={form.assigned_to} onValueChange={v => setForm(p => ({ ...p, assigned_to: v }))}>
                <SelectTrigger><SelectValue placeholder="Atribuir a" /></SelectTrigger>
                <SelectContent>
                  {sellers.map(s => <SelectItem key={s.id} value={s.id}>{s.full_name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-brand-gray-400 mb-1">Valor (R$)</label>
              <Input type="number" placeholder="0,00" value={form.value} onChange={e => setForm(p => ({ ...p, value: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-gray-400 mb-1">Observações</label>
            <textarea
              placeholder="Observações sobre o lead..."
              value={form.notes}
              onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
              rows={3}
              className="input-field resize-none"
            />
          </div>
          <div className="flex gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={onClose} className="flex-1">Cancelar</Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? 'Criando...' : 'Criar Lead'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

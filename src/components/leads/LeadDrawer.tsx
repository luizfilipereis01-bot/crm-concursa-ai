'use client'
import { useState, useEffect } from 'react'
import { Lead, FunnelStage, Profile, Activity } from '@/types'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Avatar } from '@/components/ui/avatar'
import { formatCurrency, formatPhone, formatDateTime, buildWhatsAppUrl, cn } from '@/lib/utils'
import { getTagColor as getTag } from '@/lib/constants'
import {
  X, Phone, Mail, ExternalLink, Clock, MessageCircle,
  StickyNote, PhoneCall, Video, CheckSquare, Zap, Send
} from 'lucide-react'
import toast from 'react-hot-toast'

const ACTIVITY_TYPE_CONFIG = {
  nota: { label: 'Nota', icon: StickyNote, color: 'text-brand-gray-300' },
  ligacao: { label: 'Ligação', icon: PhoneCall, color: 'text-blue-500' },
  email: { label: 'E-mail', icon: Mail, color: 'text-purple-500' },
  whatsapp: { label: 'WhatsApp', icon: MessageCircle, color: 'text-green-500' },
  reuniao: { label: 'Reunião', icon: Video, color: 'text-orange-500' },
  tarefa: { label: 'Tarefa', icon: CheckSquare, color: 'text-brand-yellow-400' },
  sistema: { label: 'Sistema', icon: Zap, color: 'text-brand-gray-300' },
}

interface LeadDrawerProps {
  lead: Lead
  open: boolean
  onClose: () => void
  stages: FunnelStage[]
  sellers: Profile[]
  onUpdate: () => void
}

export function LeadDrawer({ lead, open, onClose, stages, sellers, onUpdate }: LeadDrawerProps) {
  const [activities, setActivities] = useState<Activity[]>([])
  const [newActivity, setNewActivity] = useState('')
  const [activityType, setActivityType] = useState<Activity['type']>('nota')
  const [editValue, setEditValue] = useState(String(lead.value || 0))
  const [currentStage, setCurrentStage] = useState(lead.stage_id || '')
  const [currentAssignee, setCurrentAssignee] = useState(lead.assigned_to || '')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    const fetchActivities = async () => {
      const { data } = await supabase
        .from('activities')
        .select('*, user:profiles(*)')
        .eq('lead_id', lead.id)
        .order('created_at', { ascending: false })
      if (data) setActivities(data as Activity[])
    }
    if (open) fetchActivities()
  }, [lead.id, open])

  const handleAddActivity = async () => {
    if (!newActivity.trim()) return
    const { data: { user } } = await supabase.auth.getUser()
    const { error } = await supabase.from('activities').insert({
      lead_id: lead.id,
      user_id: user?.id,
      type: activityType,
      content: newActivity,
    })
    if (!error) {
      const { data } = await supabase
        .from('activities')
        .select('*, user:profiles(*)')
        .eq('lead_id', lead.id)
        .order('created_at', { ascending: false })
      if (data) setActivities(data as Activity[])
      setNewActivity('')
      await supabase.from('leads').update({ last_interaction_at: new Date().toISOString() }).eq('id', lead.id)
      toast.success('Atividade adicionada')
    }
  }

  const handleUpdate = async () => {
    setLoading(true)
    const { error } = await supabase.from('leads').update({
      stage_id: currentStage,
      assigned_to: currentAssignee || null,
      value: parseFloat(editValue) || 0,
    }).eq('id', lead.id)

    if (!error) {
      toast.success('Lead atualizado')
      onUpdate()
    } else {
      toast.error('Erro ao atualizar')
    }
    setLoading(false)
  }

  if (!open) return null

  const stage = stages.find(s => s.id === lead.stage_id)
  const assignee = sellers.find(s => s.id === lead.assigned_to) || lead.assignee

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div className="flex-1 bg-black/40" onClick={onClose} />

      {/* Drawer */}
      <div className="w-[480px] bg-white shadow-2xl flex flex-col h-full overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-brand-gray-200">
          <div className="flex items-center gap-3">
            <Avatar name={lead.name} size="lg" />
            <div>
              <h2 className="text-lg font-bold text-brand-gray-400">{lead.name}</h2>
              {stage && (
                <span className="badge text-xs text-white" style={{ backgroundColor: stage.color }}>
                  {stage.name}
                </span>
              )}
            </div>
          </div>
          <button onClick={onClose} className="text-brand-gray-300 hover:text-brand-gray-400 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Contact info */}
          <div className="p-5 border-b border-brand-gray-100">
            <h3 className="text-xs font-semibold text-brand-gray-300 uppercase tracking-wider mb-3">Contato</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-brand-gray-300" />
                <a
                  href={buildWhatsAppUrl(lead.phone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-brand-gray-400 hover:text-green-500 transition-colors flex items-center gap-1"
                >
                  {formatPhone(lead.phone)}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              {lead.email && (
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-brand-gray-300" />
                  <a href={`mailto:${lead.email}`} className="text-sm text-brand-gray-400 hover:underline">
                    {lead.email}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Quick actions */}
          <div className="p-5 border-b border-brand-gray-100">
            <h3 className="text-xs font-semibold text-brand-gray-300 uppercase tracking-wider mb-3">Atualizar</h3>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-brand-gray-300 mb-1 block">Etapa</label>
                  <Select value={currentStage} onValueChange={setCurrentStage}>
                    <SelectTrigger className="h-8 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {stages.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-brand-gray-300 mb-1 block">Vendedor</label>
                  <Select value={currentAssignee} onValueChange={setCurrentAssignee}>
                    <SelectTrigger className="h-8 text-sm">
                      <SelectValue placeholder="Atribuir" />
                    </SelectTrigger>
                    <SelectContent>
                      {sellers.map(s => <SelectItem key={s.id} value={s.id}>{s.full_name.split(' ')[0]}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <label className="text-xs text-brand-gray-300 mb-1 block">Valor (R$)</label>
                <Input
                  type="number"
                  value={editValue}
                  onChange={e => setEditValue(e.target.value)}
                  className="h-8 text-sm"
                />
              </div>
              <Button onClick={handleUpdate} disabled={loading} size="sm" className="w-full">
                {loading ? 'Salvando...' : 'Salvar alterações'}
              </Button>
            </div>
          </div>

          {/* Tags */}
          {lead.tags && lead.tags.length > 0 && (
            <div className="px-5 py-3 border-b border-brand-gray-100">
              <div className="flex flex-wrap gap-1.5">
                {lead.tags.map(tag => (
                  <span key={tag} className={cn('badge text-xs', getTag(tag))}>{tag}</span>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {lead.notes && (
            <div className="px-5 py-3 border-b border-brand-gray-100">
              <h3 className="text-xs font-semibold text-brand-gray-300 uppercase tracking-wider mb-2">Observações</h3>
              <p className="text-sm text-brand-gray-400">{lead.notes}</p>
            </div>
          )}

          {/* Activity timeline */}
          <div className="p-5">
            <h3 className="text-xs font-semibold text-brand-gray-300 uppercase tracking-wider mb-3">Timeline</h3>
            
            {/* Add activity */}
            <div className="bg-brand-gray-100/50 rounded-[8px] p-3 mb-4">
              <div className="flex gap-2 mb-2">
                {(Object.keys(ACTIVITY_TYPE_CONFIG) as Activity['type'][]).filter(t => t !== 'sistema').map(type => {
                  const { label, icon: Icon } = ACTIVITY_TYPE_CONFIG[type]
                  return (
                    <button
                      key={type}
                      onClick={() => setActivityType(type)}
                      className={cn(
                        'flex items-center gap-1 text-xs px-2 py-1 rounded-full border transition-colors',
                        activityType === type
                          ? 'bg-brand-gray-400 text-white border-brand-gray-400'
                          : 'bg-white text-brand-gray-300 border-brand-gray-200 hover:border-brand-gray-300'
                      )}
                    >
                      <Icon className="w-3 h-3" />
                      {label}
                    </button>
                  )
                })}
              </div>
              <div className="flex gap-2">
                <textarea
                  className="input-field flex-1 resize-none text-sm"
                  rows={2}
                  placeholder="Adicionar nota, registro de ligação..."
                  value={newActivity}
                  onChange={e => setNewActivity(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && e.ctrlKey) handleAddActivity() }}
                />
                <button
                  onClick={handleAddActivity}
                  className="btn-primary px-3 self-end"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Activity list */}
            <div className="space-y-3">
              {activities.map(activity => {
                const config = ACTIVITY_TYPE_CONFIG[activity.type]
                const Icon = config.icon
                return (
                  <div key={activity.id} className="flex gap-3">
                    <div className={cn('w-7 h-7 rounded-full bg-brand-gray-100 flex items-center justify-center flex-shrink-0', config.color)}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-medium text-brand-gray-400">
                          {activity.user?.full_name || 'Sistema'}
                        </span>
                        <span className="text-[10px] text-brand-gray-300">
                          {formatDateTime(activity.created_at)}
                        </span>
                      </div>
                      {activity.content && (
                        <p className="text-sm text-brand-gray-400">{activity.content}</p>
                      )}
                    </div>
                  </div>
                )
              })}
              {activities.length === 0 && (
                <p className="text-sm text-brand-gray-300 text-center py-4">Nenhuma atividade ainda</p>
              )}
            </div>
          </div>
        </div>

        {/* Footer action */}
        <div className="p-4 border-t border-brand-gray-200">
          <a
            href={buildWhatsAppUrl(lead.phone)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary flex items-center justify-center gap-2 w-full"
          >
            <MessageCircle className="w-4 h-4" />
            Abrir no WhatsApp
          </a>
        </div>
      </div>
    </div>
  )
}

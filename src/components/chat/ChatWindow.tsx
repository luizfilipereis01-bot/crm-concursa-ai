'use client'
import { useState, useRef, useEffect } from 'react'
import { Lead, Message } from '@/types'
import { MessageBubble } from './MessageBubble'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { formatPhone, cn } from '@/lib/utils'
import { Send, Paperclip, Smile, ExternalLink, Phone, ArrowLeft } from 'lucide-react'

// Mock messages for demo
function getMockMessages(leadId: string): Message[] {
  return [
    {
      id: '1', lead_id: leadId,
      content: 'Olá! Vi o anúncio da Concursa AI e fiquei interessado. Como funciona a plataforma?',
      is_from_lead: true,
      timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
      status: 'read',
    },
    {
      id: '2', lead_id: leadId,
      content: 'Olá! Seja bem-vindo à Concursa AI! Nossa plataforma utiliza IA para personalizar os estudos conforme o concurso que você quer fazer. Qual concurso você está preparando?',
      is_from_lead: false,
      timestamp: new Date(Date.now() - 3600000 * 1.9).toISOString(),
      status: 'read',
    },
    {
      id: '3', lead_id: leadId,
      content: 'Estou me preparando para o concurso do INSS. Você tem material específico para esse concurso?',
      is_from_lead: true,
      timestamp: new Date(Date.now() - 3600000 * 1.5).toISOString(),
      status: 'read',
    },
    {
      id: '4', lead_id: leadId,
      content: 'Sim! Temos trilhas completas para o INSS, com questões comentadas, videoaulas e simulados. O plano semestral custa R$ 297 e dá acesso a tudo. Quer que eu envie mais detalhes?',
      is_from_lead: false,
      timestamp: new Date(Date.now() - 3600000 * 1.4).toISOString(),
      status: 'delivered',
    },
  ]
}

interface ChatWindowProps {
  lead: Lead | null
  onViewLead?: (lead: Lead) => void
  onBack?: () => void
}

export function ChatWindow({ lead, onViewLead, onBack }: ChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (lead) setMessages(getMockMessages(lead.id))
  }, [lead?.id])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Hooks ready for real WhatsApp integration
  const onSendMessage = async (content: string) => {
    if (!lead || !content.trim()) return
    const msg: Message = {
      id: Date.now().toString(),
      lead_id: lead.id,
      content,
      is_from_lead: false,
      timestamp: new Date().toISOString(),
      status: 'sent',
    }
    setMessages(prev => [...prev, msg])
    setInput('')
    // TODO: integrate with WhatsApp Business API (Evolution API / Z-API)
    // await sendWhatsAppMessage(lead.phone, content)
  }

  if (!lead) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-brand-gray-100/30">
        <div className="w-16 h-16 rounded-full bg-brand-gray-200 flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-brand-gray-300" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
          </svg>
        </div>
        <p className="text-brand-gray-400 font-medium">Selecione uma conversa</p>
        <p className="text-brand-gray-300 text-sm mt-1">Escolha um lead para ver o histórico</p>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-brand-gray-200 px-4 py-3 flex items-center gap-3">
        {onBack && (
          <button onClick={onBack} className="text-brand-gray-300 hover:text-brand-gray-400 mr-1">
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
        <Avatar name={lead.name} size="md" />
        <div className="flex-1">
          <p className="text-sm font-semibold text-brand-gray-400">{lead.name}</p>
          <p className="text-xs text-brand-gray-300">{formatPhone(lead.phone)}</p>
        </div>
        <div className="flex items-center gap-2">
          {lead.stage && (
            <span className="badge text-[10px] text-white" style={{ backgroundColor: lead.stage.color }}>
              {lead.stage.name}
            </span>
          )}
          {onViewLead && (
            <Button variant="ghost" size="icon" onClick={() => onViewLead(lead)} title="Ver lead completo">
              <ExternalLink className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Integration notice */}
      <div className="bg-brand-yellow-100 border-b border-brand-yellow-200 px-4 py-2 flex items-center gap-2">
        <span className="text-[11px] text-brand-yellow-400 font-medium">
          ⚡ Integração WhatsApp em configuração — mensagens abaixo são demonstrativas
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#e5ddd5]/30">
        {messages.map(msg => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t border-brand-gray-200 p-3 flex items-end gap-2">
        <button className="text-brand-gray-300 hover:text-brand-gray-400 transition-colors p-2">
          <Smile className="w-5 h-5" />
        </button>
        <button className="text-brand-gray-300 hover:text-brand-gray-400 transition-colors p-2">
          <Paperclip className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <textarea
            className="input-field resize-none text-sm"
            rows={1}
            placeholder="Digite uma mensagem..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                onSendMessage(input)
              }
            }}
            style={{ maxHeight: '120px', overflow: 'auto' }}
          />
        </div>
        <button
          onClick={() => onSendMessage(input)}
          disabled={!input.trim()}
          className={cn(
            'p-2 rounded-full transition-colors',
            input.trim()
              ? 'bg-brand-yellow-200 text-brand-gray-400 hover:bg-brand-yellow-300'
              : 'bg-brand-gray-100 text-brand-gray-300 cursor-not-allowed'
          )}
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

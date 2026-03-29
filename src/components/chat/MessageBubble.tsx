import { cn, formatDateTime } from '@/lib/utils'
import { Message } from '@/types'
import { Check, CheckCheck } from 'lucide-react'

interface MessageBubbleProps {
  message: Message
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isSent = !message.is_from_lead

  return (
    <div className={cn('flex', isSent ? 'justify-end' : 'justify-start')}>
      <div className={cn(
        'max-w-[70%] rounded-[12px] px-4 py-2.5 shadow-sm',
        isSent
          ? 'bg-[#dcf8c6] text-brand-gray-400 rounded-tr-sm'
          : 'bg-white text-brand-gray-400 rounded-tl-sm border border-brand-gray-200'
      )}>
        <p className="text-sm leading-relaxed">{message.content}</p>
        <div className="flex items-center justify-end gap-1 mt-1">
          <span className="text-[10px] text-brand-gray-300">
            {new Date(message.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
          </span>
          {isSent && (
            message.status === 'read'
              ? <CheckCheck className="w-3 h-3 text-blue-500" />
              : message.status === 'delivered'
              ? <CheckCheck className="w-3 h-3 text-brand-gray-300" />
              : <Check className="w-3 h-3 text-brand-gray-300" />
          )}
        </div>
      </div>
    </div>
  )
}

'use client'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Lead } from '@/types'
import { Avatar } from '@/components/ui/avatar'
import { formatCurrency, formatPhone, timeAgo, getInteractionUrgency, cn } from '@/lib/utils'
import { getTagColor } from '@/lib/constants'
import { Phone, Clock, GripVertical } from 'lucide-react'
import Link from 'next/link'

interface LeadCardProps {
  lead: Lead
  onClick?: () => void
}

export function LeadCard({ lead, onClick }: LeadCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: lead.id,
    data: { lead },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const urgency = getInteractionUrgency(lead.last_interaction_at)
  const urgencyClasses = {
    none: '',
    warning: 'bg-brand-yellow-100 text-brand-yellow-400 border-brand-yellow-200',
    alert: 'bg-brand-orange-100 text-brand-orange-200 border-brand-orange-100',
    critical: 'bg-red-50 text-brand-orange-300 border-brand-orange-100',
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'bg-white rounded-[8px] border border-brand-gray-200 p-3 cursor-pointer group',
        'hover:shadow-card-hover hover:border-brand-gray-200 transition-all duration-200',
        isDragging && 'opacity-50 shadow-xl rotate-1 border-brand-yellow-200',
        'animate-new-card'
      )}
      onClick={onClick}
    >
      {/* Drag handle + Name */}
      <div className="flex items-start gap-2">
        <button
          {...attributes}
          {...listeners}
          className="mt-0.5 text-brand-gray-200 hover:text-brand-gray-300 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={e => e.stopPropagation()}
        >
          <GripVertical className="w-3.5 h-3.5" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-brand-gray-400 truncate">{lead.name}</p>
          <a
            href={`https://wa.me/${lead.phone.replace(/\D/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-brand-gray-300 hover:text-green-500 transition-colors mt-0.5"
            onClick={e => e.stopPropagation()}
          >
            <Phone className="w-3 h-3" />
            {formatPhone(lead.phone)}
          </a>
        </div>
        {lead.assignee && (
          <Avatar name={lead.assignee.full_name} size="sm" imageUrl={lead.assignee.avatar_url} />
        )}
      </div>

      {/* Source badge */}
      {lead.source && (
        <div className="mt-2">
          <span
            className="badge text-[10px] text-white"
            style={{ backgroundColor: lead.source.color || '#6E6259' }}
          >
            {lead.source.name}
          </span>
        </div>
      )}

      {/* Tags */}
      {lead.tags && lead.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {lead.tags.slice(0, 3).map(tag => (
            <span key={tag} className={cn('badge text-[10px]', getTagColor(tag))}>
              {tag}
            </span>
          ))}
          {lead.tags.length > 3 && (
            <span className="badge text-[10px] bg-brand-gray-100 text-brand-gray-300">
              +{lead.tags.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-brand-gray-100">
        <span className="text-xs font-semibold text-brand-gray-400">
          {lead.value > 0 ? formatCurrency(lead.value) : '—'}
        </span>
        {urgency !== 'none' && (
          <span className={cn(
            'badge text-[10px] border',
            urgencyClasses[urgency]
          )}>
            <Clock className="w-2.5 h-2.5 mr-0.5" />
            {timeAgo(lead.last_interaction_at)}
          </span>
        )}
      </div>
    </div>
  )
}

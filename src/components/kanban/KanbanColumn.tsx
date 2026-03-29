'use client'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { FunnelStage, Lead } from '@/types'
import { LeadCard } from './LeadCard'
import { formatCurrency, cn } from '@/lib/utils'

interface KanbanColumnProps {
  stage: FunnelStage
  leads: Lead[]
  onLeadClick: (lead: Lead) => void
}

export function KanbanColumn({ stage, leads, onLeadClick }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.id })
  const totalValue = leads.reduce((sum, l) => sum + (l.value || 0), 0)

  return (
    <div className="flex flex-col min-w-[272px] max-w-[272px]">
      {/* Column header */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: stage.color }} />
          <h3 className="text-sm font-semibold text-brand-gray-400 truncate max-w-[140px]">{stage.name}</h3>
          <span className="badge bg-brand-gray-100 text-brand-gray-300 text-[10px] px-1.5 py-0.5">
            {leads.length}
          </span>
        </div>
        {totalValue > 0 && (
          <span className="text-xs text-brand-gray-300 font-medium">{formatCurrency(totalValue)}</span>
        )}
      </div>

      {/* Drop zone */}
      <div
        ref={setNodeRef}
        className={cn(
          'flex-1 rounded-[8px] min-h-[120px] p-2 transition-colors duration-200',
          isOver ? 'bg-brand-yellow-100/50 border-2 border-dashed border-brand-yellow-200' : 'bg-brand-gray-100/40',
        )}
      >
        <SortableContext items={leads.map(l => l.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {leads.map(lead => (
              <LeadCard
                key={lead.id}
                lead={lead}
                onClick={() => onLeadClick(lead)}
              />
            ))}
          </div>
        </SortableContext>

        {leads.length === 0 && (
          <div className="flex items-center justify-center h-20">
            <p className="text-xs text-brand-gray-300">Solte aqui</p>
          </div>
        )}
      </div>
    </div>
  )
}

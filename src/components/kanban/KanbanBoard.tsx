'use client'
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core'
import { useState, useCallback } from 'react'
import { FunnelStage, Lead } from '@/types'
import { KanbanColumn } from './KanbanColumn'
import { LeadCard } from './LeadCard'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'

interface KanbanBoardProps {
  stages: FunnelStage[]
  leadsByStage: Record<string, Lead[]>
  onLeadClick: (lead: Lead) => void
  onLeadsUpdate: () => void
}

export function KanbanBoard({ stages, leadsByStage, onLeadClick, onLeadsUpdate }: KanbanBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const [localLeadsByStage, setLocalLeadsByStage] = useState(leadsByStage)
  const supabase = createClient()

  // Update local state when props change
  if (JSON.stringify(leadsByStage) !== JSON.stringify(localLeadsByStage) && !activeId) {
    setLocalLeadsByStage(leadsByStage)
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  const findLead = (id: string): Lead | undefined => {
    for (const stageLeads of Object.values(localLeadsByStage)) {
      const lead = stageLeads.find(l => l.id === id)
      if (lead) return lead
    }
  }

  const findStageForLead = (leadId: string): string | undefined => {
    for (const [stageId, stageLeads] of Object.entries(localLeadsByStage)) {
      if (stageLeads.find(l => l.id === leadId)) return stageId
    }
  }

  const activeLead = activeId ? findLead(activeId) : null

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(String(event.active.id))
  }, [])

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)
    if (!over) return

    const leadId = String(active.id)
    const overId = String(over.id)

    // Determine target stage
    let targetStageId = overId
    // If dropped on a lead, find that lead's stage
    const isDroppedOnLead = stages.every(s => s.id !== overId)
    if (isDroppedOnLead) {
      const targetStage = findStageForLead(overId)
      if (!targetStage) return
      targetStageId = targetStage
    }

    const sourceStageId = findStageForLead(leadId)
    if (!sourceStageId || sourceStageId === targetStageId) return

    const lead = findLead(leadId)
    if (!lead) return

    // Optimistic update
    const newLeadsByStage = { ...localLeadsByStage }
    newLeadsByStage[sourceStageId] = newLeadsByStage[sourceStageId].filter(l => l.id !== leadId)
    newLeadsByStage[targetStageId] = [
      { ...lead, stage_id: targetStageId },
      ...(newLeadsByStage[targetStageId] || []),
    ]
    setLocalLeadsByStage(newLeadsByStage)

    // Persist to DB
    const [{ error: leadError }, { error: historyError }] = await Promise.all([
      supabase.from('leads').update({ stage_id: targetStageId, updated_at: new Date().toISOString() }).eq('id', leadId),
      supabase.from('lead_history').insert({
        lead_id: leadId,
        from_stage_id: sourceStageId,
        to_stage_id: targetStageId,
      }),
    ])

    if (leadError) {
      toast.error('Erro ao mover lead')
      setLocalLeadsByStage(leadsByStage)
    } else {
      const targetStage = stages.find(s => s.id === targetStageId)
      toast.success(`Lead movido para "${targetStage?.name}"`)
      onLeadsUpdate()
    }
  }, [localLeadsByStage, stages, leadsByStage, supabase, onLeadsUpdate])

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4 px-6 pt-4 h-full">
        {stages.map(stage => (
          <KanbanColumn
            key={stage.id}
            stage={stage}
            leads={localLeadsByStage[stage.id] || []}
            onLeadClick={onLeadClick}
          />
        ))}
      </div>

      <DragOverlay>
        {activeLead && (
          <div className="rotate-2 opacity-90 scale-105">
            <LeadCard lead={activeLead} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}

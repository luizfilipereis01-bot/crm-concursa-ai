export type UserRole = 'gerente' | 'vendedor'
export type ActivityType = 'nota' | 'ligacao' | 'email' | 'whatsapp' | 'reuniao' | 'tarefa' | 'sistema'
export type DistributionMode = 'round_robin' | 'manual' | 'by_source'

export interface Profile {
  id: string
  full_name: string
  email: string
  role: UserRole
  avatar_url: string | null
  is_online: boolean
  last_seen_at: string | null
  created_at: string
}

export interface LeadSource {
  id: string
  name: string
  icon: string | null
  color: string | null
  is_active: boolean
  webhook_token: string
  created_at: string
}

export interface FunnelStage {
  id: string
  name: string
  position: number
  color: string
  is_won: boolean
  is_lost: boolean
  created_at: string
}

export interface Lead {
  id: string
  name: string
  phone: string
  email: string | null
  source_id: string | null
  stage_id: string | null
  assigned_to: string | null
  value: number
  notes: string | null
  tags: string[]
  metadata: Record<string, unknown>
  lost_reason: string | null
  created_at: string
  updated_at: string
  last_interaction_at: string | null
  // Joined fields
  source?: LeadSource
  stage?: FunnelStage
  assignee?: Profile
}

export interface LeadHistory {
  id: string
  lead_id: string
  from_stage_id: string | null
  to_stage_id: string | null
  moved_by: string | null
  notes: string | null
  created_at: string
  from_stage?: FunnelStage
  to_stage?: FunnelStage
  mover?: Profile
}

export interface Activity {
  id: string
  lead_id: string
  user_id: string | null
  type: ActivityType
  content: string | null
  metadata: Record<string, unknown>
  created_at: string
  user?: Profile
}

export interface LeadDistributionRule {
  id: string
  mode: DistributionMode
  source_id: string | null
  assigned_to: string | null
  created_at: string
}

// For dashboard stats
export interface DashboardStats {
  totalLeads: number
  convertedLeads: number
  conversionRate: number
  averageTicket: number
  averageConversionDays: number
  leadsByStage: { stage: string; count: number; value: number }[]
  leadsBySource: { source: string; count: number; color: string }[]
  sellerPerformance: { seller: string; leads: number; converted: number; rate: number }[]
  recentLeads: Lead[]
}

// Chat/WhatsApp types (for future integration)
export interface Message {
  id: string
  lead_id: string
  content: string
  is_from_lead: boolean
  timestamp: string
  status?: 'sent' | 'delivered' | 'read'
}

export interface Conversation {
  lead: Lead
  messages: Message[]
  unread_count: number
  last_message?: Message
}

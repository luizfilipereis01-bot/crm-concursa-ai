export const STAGE_COLORS: Record<string, string> = {
  'Novo Lead': '#F3E600',
  'Primeiro Contato': '#F87C56',
  'Qualificação': '#6E6259',
  'Proposta Enviada': '#3D3935',
  'Negociação': '#F4633A',
  'Fechado Ganho': '#22C55E',
  'Fechado Perdido': '#BE531C',
}

export const SOURCE_COLORS: Record<string, string> = {
  'Meta Ads': '#1877F2',
  'Google Ads': '#4285F4',
  'Landing Page': '#F3E600',
  'Indicação': '#22C55E',
  'WhatsApp Orgânico': '#25D366',
}

export const ACTIVITY_LABELS: Record<string, string> = {
  nota: 'Nota',
  ligacao: 'Ligação',
  email: 'E-mail',
  whatsapp: 'WhatsApp',
  reuniao: 'Reunião',
  tarefa: 'Tarefa',
  sistema: 'Sistema',
}

export const ACTIVITY_ICONS: Record<string, string> = {
  nota: 'StickyNote',
  ligacao: 'Phone',
  email: 'Mail',
  whatsapp: 'MessageCircle',
  reuniao: 'Video',
  tarefa: 'CheckSquare',
  sistema: 'Zap',
}

export const TAG_COLORS: Record<string, string> = {
  premium: 'bg-brand-yellow-100 text-brand-yellow-400',
  anual: 'bg-blue-100 text-blue-600',
  semestral: 'bg-purple-100 text-purple-600',
  familia: 'bg-pink-100 text-pink-600',
  indicacao: 'bg-green-100 text-green-600',
  'concurso-federal': 'bg-indigo-100 text-indigo-600',
  'concurso-estadual': 'bg-cyan-100 text-cyan-600',
  default: 'bg-brand-gray-100 text-brand-gray-300',
}

export function getTagColor(tag: string): string {
  return TAG_COLORS[tag] || TAG_COLORS.default
}

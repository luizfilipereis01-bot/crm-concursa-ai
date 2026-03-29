import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { formatDistanceToNow, differenceInHours } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length === 13) {
    return `+${cleaned.slice(0, 2)} (${cleaned.slice(2, 4)}) ${cleaned.slice(4, 9)}-${cleaned.slice(9)}`
  }
  if (cleaned.length === 11) {
    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`
  }
  return phone
}

export function timeAgo(date: string | null): string {
  if (!date) return 'Nunca'
  return formatDistanceToNow(new Date(date), { locale: ptBR, addSuffix: true })
}

export function getInteractionUrgency(lastInteractionAt: string | null): 'none' | 'warning' | 'alert' | 'critical' {
  if (!lastInteractionAt) return 'critical'
  const hours = differenceInHours(new Date(), new Date(lastInteractionAt))
  if (hours >= 72) return 'critical'
  if (hours >= 48) return 'alert'
  if (hours >= 24) return 'warning'
  return 'none'
}

export function getInteractionBadgeClass(urgency: ReturnType<typeof getInteractionUrgency>): string {
  switch (urgency) {
    case 'critical': return 'bg-brand-orange-100 text-brand-orange-400 border border-brand-orange-200'
    case 'alert': return 'bg-orange-100 text-brand-orange-300 border border-brand-orange-200'
    case 'warning': return 'bg-yellow-50 text-brand-yellow-400 border border-brand-yellow-200'
    default: return 'bg-brand-gray-100 text-brand-gray-300 border border-brand-gray-200'
  }
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map(n => n[0])
    .join('')
    .toUpperCase()
}

export function buildWhatsAppUrl(phone: string, message?: string): string {
  const cleaned = phone.replace(/\D/g, '')
  const base = `https://wa.me/${cleaned}`
  if (message) return `${base}?text=${encodeURIComponent(message)}`
  return base
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(date))
}

export function formatDateTime(date: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Bom dia'
  if (hour < 18) return 'Boa tarde'
  return 'Boa noite'
}

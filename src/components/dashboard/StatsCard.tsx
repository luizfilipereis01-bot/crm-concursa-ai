import { cn, formatCurrency } from '@/lib/utils'
import { LucideIcon } from 'lucide-react'

interface StatsCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: LucideIcon
  trend?: { value: number; label: string }
  color?: 'yellow' | 'orange' | 'green' | 'gray'
}

export function StatsCard({ title, value, subtitle, icon: Icon, trend, color = 'yellow' }: StatsCardProps) {
  const colorMap = {
    yellow: 'bg-brand-yellow-100 text-brand-yellow-400',
    orange: 'bg-brand-orange-100 text-brand-orange-300',
    green: 'bg-green-100 text-green-600',
    gray: 'bg-brand-gray-100 text-brand-gray-300',
  }

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-brand-gray-300">{title}</p>
          <p className="text-2xl font-bold text-brand-gray-400 mt-1">{value}</p>
          {subtitle && <p className="text-xs text-brand-gray-300 mt-0.5">{subtitle}</p>}
          {trend && (
            <div className={cn(
              'inline-flex items-center gap-1 text-xs mt-2 px-2 py-0.5 rounded-full',
              trend.value >= 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'
            )}>
              <span>{trend.value >= 0 ? '↑' : '↓'} {Math.abs(trend.value)}%</span>
              <span className="text-brand-gray-300">{trend.label}</span>
            </div>
          )}
        </div>
        <div className={cn('w-10 h-10 rounded-[8px] flex items-center justify-center', colorMap[color])}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  )
}

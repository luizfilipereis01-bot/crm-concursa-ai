import * as React from "react"
import { cn } from "@/lib/utils"

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info'
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  const variants = {
    default: 'bg-brand-gray-100 text-brand-gray-300',
    success: 'bg-green-100 text-green-700',
    warning: 'bg-brand-yellow-100 text-brand-yellow-400',
    danger: 'bg-brand-orange-100 text-brand-orange-400',
    info: 'bg-blue-100 text-blue-600',
  }
  return (
    <span
      className={cn('badge', variants[variant], className)}
      {...props}
    />
  )
}

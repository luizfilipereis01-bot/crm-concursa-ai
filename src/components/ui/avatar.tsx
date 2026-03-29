import * as React from "react"
import { cn, getInitials } from "@/lib/utils"

interface AvatarProps {
  name: string
  imageUrl?: string | null
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function Avatar({ name, imageUrl, size = 'md', className }: AvatarProps) {
  const sizes = { sm: 'w-6 h-6 text-xs', md: 'w-8 h-8 text-sm', lg: 'w-10 h-10 text-base' }
  
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name}
        className={cn('rounded-full object-cover', sizes[size], className)}
      />
    )
  }

  return (
    <div className={cn(
      'rounded-full bg-brand-yellow-200 text-brand-gray-400 font-semibold flex items-center justify-center flex-shrink-0',
      sizes[size], className
    )}>
      {getInitials(name)}
    </div>
  )
}

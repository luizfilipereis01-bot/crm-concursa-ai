'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Kanban,
  Users,
  MessageCircle,
  Settings,
  User,
  LogOut,
  TrendingUp,
} from 'lucide-react'

const menuItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, gerenteOnly: true },
  { href: '/funil', label: 'Funil', icon: Kanban, gerenteOnly: false },
  { href: '/leads', label: 'Leads', icon: Users, gerenteOnly: false },
  { href: '/conversas', label: 'Conversas', icon: MessageCircle, gerenteOnly: false },
  { href: '/configuracoes', label: 'Configurações', icon: Settings, gerenteOnly: true },
  { href: '/perfil', label: 'Meu Perfil', icon: User, gerenteOnly: false },
]

export function Sidebar() {
  const pathname = usePathname()
  const { profile, signOut, toggleOnlineStatus } = useAuth()

  const visibleItems = menuItems.filter(item =>
    !item.gerenteOnly || profile?.role === 'gerente'
  )

  return (
    <aside className="fixed left-0 top-0 h-full w-60 bg-brand-gray-400 flex flex-col z-40">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
        <LogoMark />
        <div>
          <span className="text-white font-bold text-base leading-none">Concursa</span>
          <span className="text-brand-yellow-200 font-bold text-base leading-none"> AI</span>
          <p className="text-white/40 text-[10px] mt-0.5">CRM Comercial</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {visibleItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          const Icon = item.icon
          return (
            <Link key={item.href} href={item.href}>
              <div className={cn('sidebar-item', isActive && 'sidebar-item-active')}>
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{item.label}</span>
                {item.href === '/conversas' && (
                  <span className="ml-auto bg-brand-orange-300 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                    3
                  </span>
                )}
              </div>
            </Link>
          )
        })}
      </nav>

      {/* User section */}
      {profile && (
        <div className="border-t border-white/10 p-3 space-y-3">
          {/* Online toggle (vendedores) */}
          {profile.role === 'vendedor' && (
            <div className="flex items-center justify-between px-2 py-2 rounded-[6px] bg-white/5">
              <div className="flex items-center gap-2">
                <span className={cn(
                  'w-2 h-2 rounded-full flex-shrink-0',
                  profile.is_online ? 'bg-green-400' : 'bg-brand-gray-300'
                )} />
                <span className="text-xs text-white/70">
                  {profile.is_online ? 'Online' : 'Offline'}
                </span>
              </div>
              <Switch
                checked={profile.is_online}
                onCheckedChange={toggleOnlineStatus}
              />
            </div>
          )}

          {/* User info */}
          <div className="flex items-center gap-2 px-2">
            <div className="w-8 h-8 rounded-full bg-brand-yellow-200 flex items-center justify-center flex-shrink-0">
              <span className="text-brand-gray-400 text-xs font-bold">
                {profile.full_name.split(' ').slice(0, 2).map(n => n[0]).join('')}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-medium truncate">{profile.full_name}</p>
              <p className="text-white/40 text-[10px] truncate capitalize">{profile.role}</p>
            </div>
            <button
              onClick={signOut}
              className="text-white/40 hover:text-white transition-colors p-1 rounded"
              title="Sair"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </aside>
  )
}

function LogoMark() {
  return (
    <div className="w-8 h-8 flex-shrink-0">
      <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="16" cy="16" r="14" fill="#F3E600"/>
        {/* 4-pointed star */}
        <path
          d="M16 6 L17.5 14.5 L26 16 L17.5 17.5 L16 26 L14.5 17.5 L6 16 L14.5 14.5 Z"
          fill="#3D3935"
        />
      </svg>
    </div>
  )
}

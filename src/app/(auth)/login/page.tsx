'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Mail, Lock, AlertCircle } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
    
    if (authError) {
      setError('E-mail ou senha inválidos. Verifique suas credenciais.')
      setLoading(false)
      return
    }

    router.push('/funil')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-brand-gray-100 flex items-center justify-center p-4">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-brand-gray-100 via-background to-brand-yellow-100 opacity-70" />
      
      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-[12px] shadow-xl border border-brand-gray-200 p-8">
          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 mb-4">
              <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="32" cy="32" r="30" fill="#F3E600"/>
                <circle cx="32" cy="32" r="28" fill="#F3E600" stroke="#E1CD00" strokeWidth="1"/>
                {/* 4-pointed star */}
                <path
                  d="M32 10 L35 29 L54 32 L35 35 L32 54 L29 35 L10 32 L29 29 Z"
                  fill="#3D3935"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-brand-gray-400">
              Concursa <span className="text-brand-yellow-300">AI</span>
            </h1>
            <p className="text-brand-gray-300 text-sm mt-1">CRM Comercial</p>
          </div>

          <h2 className="text-xl font-semibold text-brand-gray-400 mb-6 text-center">
            Entrar na sua conta
          </h2>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-brand-gray-400 mb-1.5">
                E-mail
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gray-300" />
                <Input
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="pl-10"
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-brand-gray-400 mb-1.5">
                Senha
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gray-300" />
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="pl-10"
                  required
                  autoComplete="current-password"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-brand-orange-300 bg-brand-orange-100 rounded-[6px] px-3 py-2 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-10 text-base"
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-brand-gray-400/30 border-t-brand-gray-400 rounded-full animate-spin" />
                  Entrando...
                </div>
              ) : 'Entrar'}
            </Button>
          </form>

          <p className="text-center text-xs text-brand-gray-300 mt-6">
            Não tem acesso? Fale com o gerente da equipe.
          </p>
        </div>

        <p className="text-center text-xs text-brand-gray-300 mt-4">
          © 2024 Concursa AI. Todos os direitos reservados.
        </p>
      </div>
    </div>
  )
}

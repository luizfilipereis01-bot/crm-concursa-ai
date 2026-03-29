import { Sidebar } from '@/components/layout/Sidebar'
import { Toaster } from 'react-hot-toast'

export const dynamic = 'force-dynamic'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar />
      <main className="flex-1 ml-60 overflow-auto">
        {children}
      </main>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#3D3935',
            color: '#fff',
            borderRadius: '8px',
          },
        }}
      />
    </div>
  )
}

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  Wallet, 
  ArrowLeftRight, 
  Calculator, 
  Download,
  Upload,
  X,
  TrendingUp
} from 'lucide-react'
import { ThemeToggle } from '@/components/theme-toggle'
import { AutoUpdateStatus } from '@/components/auto-update-status'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

const navItems = [
  { href: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/ativos', icon: Wallet, label: 'Ativos' },
  { href: '/transacoes', icon: ArrowLeftRight, label: 'Transações' },
  { href: '/impostos', icon: Calculator, label: 'Impostos' },
  { href: '/import', icon: Upload, label: 'Importar' },
  { href: '/backup', icon: Download, label: 'Backup' },
]

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname()

  return (
    <>
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      <aside className={`
        fixed top-0 left-0 z-50 h-full w-64 bg-card border-r transform transition-transform duration-200 ease-in-out flex flex-col
        lg:translate-x-0 lg:static lg:z-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center justify-between p-4 border-b">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-primary" />
            Portfolio Renda
          </h1>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <button className="lg:hidden p-1" onClick={onClose}>
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        
        <nav className="p-4 space-y-2 flex-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive 
                    ? 'bg-primary text-primary-foreground' 
                    : 'hover:bg-accent'
                }`}
                onClick={onClose}
              >
                <item.icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>
        
        {/* Status de atualização automática */}
        <div className="p-4 border-t">
          <AutoUpdateStatus />
        </div>
      </aside>
    </>
  )
}

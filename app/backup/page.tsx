'use client'

import { useState } from 'react'
import { 
  Download,
  Menu,
  Upload,
  AlertTriangle
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Sidebar } from '@/components/sidebar'

export default function BackupPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex min-h-screen">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 p-4 lg:p-8">
        <div className="flex items-center justify-between mb-6 lg:hidden">
          <button onClick={() => setSidebarOpen(true)}>
            <Menu className="h-6 w-6" />
          </button>
          <h1 className="text-xl font-bold">Backup</h1>
          <div className="w-6" />
        </div>

        <div className="hidden lg:block mb-6">
          <h1 className="text-3xl font-bold">Backup e Restore</h1>
          <p className="text-muted-foreground">Gerencie seus dados</p>
        </div>

        {/* Info */}
        <Card className="mb-6 bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
          <CardContent className="pt-6">
            <p className="text-sm">
              📍 <strong>Local do banco de dados:</strong>{' '}
              <code className="bg-muted px-2 py-1 rounded">prisma/portfolio.db</code>
            </p>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Backup */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5" />
                Criar Backup
              </CardTitle>
              <CardDescription>
                Faça download do banco de dados para backup
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                O arquivo de backup contém todos os seus ativos, transações e configurações.
                Guarde em local seguro.
              </p>
              <Button asChild>
                <a href="/api/backup" download="portfolio-backup.db">
                  <Download className="mr-2 h-4 w-4" />
                  Baixar Backup
                </a>
              </Button>
            </CardContent>
          </Card>

          {/* Restore */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Restaurar Backup
              </CardTitle>
              <CardDescription>
                Restaure dados de um backup anterior
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Para restaurar um backup, substitua o arquivo{' '}
                <code className="bg-muted px-1 rounded">prisma/portfolio.db</code>{' '}
                pelo arquivo de backup e reinicie a aplicação.
              </p>
              <p className="text-sm text-yellow-600 dark:text-yellow-400">
                ⚠️ A restauração substituirá todos os dados atuais!
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Zona de perigo */}
        <Card className="mt-6 border-red-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-500">
              <AlertTriangle className="h-5 w-5" />
              Zona de Perigo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Para limpar todos os dados, delete o arquivo{' '}
              <code className="bg-muted px-1 rounded">prisma/portfolio.db</code>{' '}
              e execute <code className="bg-muted px-1 rounded">npx prisma db push</code>{' '}
              para criar um novo banco vazio.
            </p>
            <p className="text-sm text-red-500">
              ⚠️ Esta ação é irreversível! Faça backup antes.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

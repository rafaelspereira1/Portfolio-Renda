'use client'

import { useState } from 'react'
import { 
  Menu,
  Upload,
  FileSpreadsheet,
  CheckCircle,
  AlertCircle,
  Loader2,
  Info
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Sidebar } from '@/components/sidebar'
import { formatCurrency } from '@/lib/types'

interface ImportResult {
  success: boolean
  message: string
  summary?: {
    dataOperacao: string
    numeroNota: string
    cliente: string
    totalCompras: number
    totalVendas: number
    totalOperacoes: number
  }
  imported?: {
    assetsCreated: number
    transactionsCreated: number
    errors: string[]
  }
  parseErrors?: string[]
  error?: string
  details?: string[]
}

export default function ImportPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [importing, setImporting] = useState(false)
  const [result, setResult] = useState<ImportResult | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      setResult(null)
    }
  }

  const handleImport = async () => {
    if (!file) return
    
    setImporting(true)
    setResult(null)
    
    try {
      const formData = new FormData()
      formData.append('file', file)
      
      const response = await fetch('/api/import/inter', {
        method: 'POST',
        body: formData
      })
      
      const data = await response.json()
      
      if (response.ok) {
        setResult(data)
        setFile(null)
        // Limpar input
        const input = document.getElementById('file-input') as HTMLInputElement
        if (input) input.value = ''
      } else {
        setResult({
          success: false,
          message: data.error || 'Erro na importação',
          error: data.error,
          details: data.details
        })
      }
    } catch (error) {
      setResult({
        success: false,
        message: 'Erro ao conectar com servidor',
        error: error instanceof Error ? error.message : 'Erro desconhecido'
      })
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 lg:ml-0">
        <header className="sticky top-0 z-30 flex items-center gap-4 border-b bg-background px-4 py-3">
          <button className="lg:hidden" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-6 w-6" />
          </button>
          <h2 className="text-xl font-semibold">Importar Nota de Corretagem</h2>
        </header>

        <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
          {/* Instruções */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="h-5 w-5 text-blue-500" />
                Instruções
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Faça o download da nota de corretagem no formato XLS do Banco Inter</li>
                <li>• O arquivo deve ser no formato original exportado pela corretora</li>
                <li>• Ativos serão criados automaticamente se não existirem</li>
                <li>• Cotações serão buscadas automaticamente para novos ativos</li>
                <li>• Transações duplicadas podem ser criadas se importar o mesmo arquivo duas vezes</li>
              </ul>
            </CardContent>
          </Card>

          {/* Upload */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5" />
                Upload de Arquivo
              </CardTitle>
              <CardDescription>
                Selecione o arquivo XLS da nota de corretagem do Banco Inter
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="file-input">Arquivo XLS</Label>
                <Input
                  id="file-input"
                  type="file"
                  accept=".xls,.xlsx"
                  onChange={handleFileChange}
                  disabled={importing}
                />
              </div>
              
              {file && (
                <div className="p-3 bg-muted rounded-lg flex items-center gap-3">
                  <FileSpreadsheet className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="font-medium">{file.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {(file.size / 1024).toFixed(2)} KB
                    </p>
                  </div>
                </div>
              )}
              
              <Button 
                onClick={handleImport} 
                disabled={!file || importing}
                className="w-full"
              >
                {importing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Importando...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Importar Nota de Corretagem
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Resultado */}
          {result && (
            <Card className={result.success ? 'border-green-500' : 'border-red-500'}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {result.success ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-red-500" />
                  )}
                  {result.success ? 'Importação Concluída' : 'Erro na Importação'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className={result.success ? 'text-green-600' : 'text-red-600'}>
                  {result.message}
                </p>
                
                {result.success && result.summary && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="text-sm text-muted-foreground">Data Operação</p>
                      <p className="font-semibold">
                        {new Date(result.summary.dataOperacao).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="text-sm text-muted-foreground">Número Nota</p>
                      <p className="font-semibold">{result.summary.numeroNota}</p>
                    </div>
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="text-sm text-muted-foreground">Total Operações</p>
                      <p className="font-semibold">{result.summary.totalOperacoes}</p>
                    </div>
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="text-sm text-muted-foreground">Total Compras</p>
                      <p className="font-semibold text-red-600">
                        {formatCurrency(result.summary.totalCompras)}
                      </p>
                    </div>
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="text-sm text-muted-foreground">Total Vendas</p>
                      <p className="font-semibold text-green-600">
                        {formatCurrency(result.summary.totalVendas)}
                      </p>
                    </div>
                    {result.imported && (
                      <div className="p-3 bg-muted rounded-lg">
                        <p className="text-sm text-muted-foreground">Ativos Criados</p>
                        <p className="font-semibold">{result.imported.assetsCreated}</p>
                      </div>
                    )}
                  </div>
                )}
                
                {/* Erros */}
                {(result.details || result.imported?.errors?.length || result.parseErrors?.length) && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-red-600 mb-2">Erros/Avisos:</p>
                    <ul className="text-sm text-red-500 space-y-1">
                      {result.details?.map((err, i) => (
                        <li key={i}>• {err}</li>
                      ))}
                      {result.imported?.errors?.map((err, i) => (
                        <li key={`imp-${i}`}>• {err}</li>
                      ))}
                      {result.parseErrors?.map((err, i) => (
                        <li key={`parse-${i}`}>• {err}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}

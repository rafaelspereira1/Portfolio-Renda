'use client'

import { useState } from 'react'
import { 
  Menu,
  Calculator,
  AlertCircle,
  CheckCircle
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Sidebar } from '@/components/sidebar'
import { formatCurrency, MonthlyTaxSummary } from '@/lib/types'

const months = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
]

export default function ImpostosPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{
    summary: MonthlyTaxSummary
    darfInfo: {
      codigoReceita: string
      periodoApuracao: string
      valorPrincipal: number
      observacoes: string
    }
  } | null>(null)
  
  const currentDate = new Date()
  const [year, setYear] = useState(currentDate.getFullYear().toString())
  const [month, setMonth] = useState((currentDate.getMonth() + 1).toString())
  const [accumulatedSwingLoss, setAccumulatedSwingLoss] = useState('')
  const [accumulatedDayTradeLoss, setAccumulatedDayTradeLoss] = useState('')

  const handleCalculate = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        year,
        month,
        accumulatedSwingLoss: accumulatedSwingLoss || '0',
        accumulatedDayTradeLoss: accumulatedDayTradeLoss || '0',
      })
      
      const response = await fetch(`/api/taxes?${params}`)
      if (response.ok) {
        const data = await response.json()
        setResult(data)
      }
    } catch (error) {
      console.error('Erro ao calcular impostos:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 p-4 lg:p-8">
        <div className="flex items-center justify-between mb-6 lg:hidden">
          <button onClick={() => setSidebarOpen(true)}>
            <Menu className="h-6 w-6" />
          </button>
          <h1 className="text-xl font-bold">Impostos</h1>
          <div className="w-6" />
        </div>

        <div className="hidden lg:block mb-6">
          <h1 className="text-3xl font-bold">Cálculo de Impostos</h1>
          <p className="text-muted-foreground">Calcule o IR sobre vendas de ativos</p>
        </div>

        {/* Info box */}
        <Card className="mb-6 bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <AlertCircle className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
              <div className="text-sm space-y-1">
                <p><strong>Regras de tributação implementadas:</strong></p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li><strong>Ações (Swing Trade):</strong> 15% sobre lucro. Isento se vendas ≤ R$ 20.000/mês</li>
                  <li><strong>Day Trade:</strong> 20% sobre lucro (sem isenção)</li>
                  <li><strong>FIIs:</strong> 20% sobre lucro (sem isenção)</li>
                  <li><strong>ETFs:</strong> 15% sobre lucro (sem isenção)</li>
                  <li><strong>BDRs:</strong> 15% sobre lucro (sem isenção)</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Formulário */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Selecione o Período</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <div className="space-y-2">
                <Label>Ano</Label>
                <Select value={year} onValueChange={setYear}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 6 }, (_, i) => currentDate.getFullYear() - i).map((y) => (
                      <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Mês</Label>
                <Select value={month} onValueChange={setMonth}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {months.map((m, i) => (
                      <SelectItem key={i} value={(i + 1).toString()}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Prejuízo Swing Trade Acumulado</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={accumulatedSwingLoss}
                  onChange={(e) => setAccumulatedSwingLoss(e.target.value)}
                  placeholder="0.00"
                />
              </div>
              
              <div className="space-y-2">
                <Label>Prejuízo Day Trade Acumulado</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={accumulatedDayTradeLoss}
                  onChange={(e) => setAccumulatedDayTradeLoss(e.target.value)}
                  placeholder="0.00"
                />
              </div>
            </div>
            
            <Button onClick={handleCalculate} disabled={loading}>
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              ) : (
                <Calculator className="mr-2 h-4 w-4" />
              )}
              Calcular Impostos
            </Button>
          </CardContent>
        </Card>

        {/* Resultado */}
        {result && (
          <>
            {/* Métricas */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Total Vendas</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{formatCurrency(result.summary.totalSales)}</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Lucro Bruto</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-green-500">{formatCurrency(result.summary.totalProfit)}</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Prejuízo</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-red-500">{formatCurrency(result.summary.totalLoss)}</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Resultado Líquido</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className={`text-2xl font-bold ${result.summary.netProfit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {formatCurrency(result.summary.netProfit)}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Detalhamento */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Detalhamento por Tipo</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tipo</TableHead>
                      <TableHead className="text-right">Lucro</TableHead>
                      <TableHead className="text-center">Isento?</TableHead>
                      <TableHead className="text-right">Alíquota</TableHead>
                      <TableHead className="text-right">Imposto</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.summary.swingTradeProfit > 0 && (
                      <TableRow>
                        <TableCell>Ações (Swing Trade)</TableCell>
                        <TableCell className="text-right">{formatCurrency(result.summary.swingTradeProfit)}</TableCell>
                        <TableCell className="text-center">
                          {result.summary.swingTradeExempt ? (
                            <span className="text-green-500">✓ Sim</span>
                          ) : (
                            <span className="text-red-500">✗ Não</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">15%</TableCell>
                        <TableCell className="text-right">{formatCurrency(result.summary.swingTradeTax)}</TableCell>
                      </TableRow>
                    )}
                    {result.summary.dayTradeProfit > 0 && (
                      <TableRow>
                        <TableCell>Day Trade</TableCell>
                        <TableCell className="text-right">{formatCurrency(result.summary.dayTradeProfit)}</TableCell>
                        <TableCell className="text-center"><span className="text-red-500">✗ Não</span></TableCell>
                        <TableCell className="text-right">20%</TableCell>
                        <TableCell className="text-right">{formatCurrency(result.summary.dayTradeTax)}</TableCell>
                      </TableRow>
                    )}
                    {result.summary.fiiProfit > 0 && (
                      <TableRow>
                        <TableCell>FII</TableCell>
                        <TableCell className="text-right">{formatCurrency(result.summary.fiiProfit)}</TableCell>
                        <TableCell className="text-center"><span className="text-red-500">✗ Não</span></TableCell>
                        <TableCell className="text-right">20%</TableCell>
                        <TableCell className="text-right">{formatCurrency(result.summary.fiiTax)}</TableCell>
                      </TableRow>
                    )}
                    {result.summary.etfProfit > 0 && (
                      <TableRow>
                        <TableCell>ETF</TableCell>
                        <TableCell className="text-right">{formatCurrency(result.summary.etfProfit)}</TableCell>
                        <TableCell className="text-center"><span className="text-red-500">✗ Não</span></TableCell>
                        <TableCell className="text-right">15%</TableCell>
                        <TableCell className="text-right">{formatCurrency(result.summary.etfTax)}</TableCell>
                      </TableRow>
                    )}
                    {result.summary.bdrProfit > 0 && (
                      <TableRow>
                        <TableCell>BDR</TableCell>
                        <TableCell className="text-right">{formatCurrency(result.summary.bdrProfit)}</TableCell>
                        <TableCell className="text-center"><span className="text-red-500">✗ Não</span></TableCell>
                        <TableCell className="text-right">15%</TableCell>
                        <TableCell className="text-right">{formatCurrency(result.summary.bdrTax)}</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* DARF */}
            <Card className={result.summary.totalTaxDue > 0 ? 'border-red-500' : 'border-green-500'}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {result.summary.totalTaxDue > 0 ? (
                    <AlertCircle className="h-5 w-5 text-red-500" />
                  ) : (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  )}
                  Imposto a Pagar
                </CardTitle>
              </CardHeader>
              <CardContent>
                {result.summary.totalTaxDue > 0 ? (
                  <div className="space-y-4">
                    <p className="text-3xl font-bold text-red-500">
                      DARF: {formatCurrency(result.summary.totalTaxDue)}
                    </p>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Código da Receita</p>
                        <p className="font-medium">{result.darfInfo.codigoReceita}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Período de Apuração</p>
                        <p className="font-medium">{result.darfInfo.periodoApuracao}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Valor Principal</p>
                        <p className="font-medium">{formatCurrency(result.darfInfo.valorPrincipal)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Vencimento</p>
                        <p className="font-medium">Último dia útil do mês seguinte</p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      📝 {result.darfInfo.observacoes}
                    </p>
                  </div>
                ) : (
                  <p className="text-xl font-medium text-green-500">
                    ✓ Nenhum imposto a pagar neste período!
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Prejuízos a compensar */}
            {(result.summary.accumulatedSwingLoss > 0 || result.summary.accumulatedDayTradeLoss > 0) && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Prejuízos a Compensar (próximos meses)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-muted-foreground">Swing Trade</p>
                      <p className="text-xl font-bold">{formatCurrency(result.summary.accumulatedSwingLoss)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Day Trade</p>
                      <p className="text-xl font-bold">{formatCurrency(result.summary.accumulatedDayTradeLoss)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </main>
    </div>
  )
}

'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  Menu,
  TrendingUp,
  TrendingDown,
  PieChart,
  Wallet
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Sidebar } from '@/components/sidebar'
import { formatCurrency, formatPercent, PortfolioSummary, PortfolioPosition } from '@/lib/types'

// Componente de métrica
function MetricCard({ 
  title, 
  value, 
  subtitle,
  trend,
  icon: Icon 
}: { 
  title: string
  value: string
  subtitle?: string
  trend?: 'up' | 'down' | 'neutral'
  icon?: React.ComponentType<{ className?: string }>
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {subtitle && (
          <p className={`text-xs ${
            trend === 'up' ? 'text-green-500' : 
            trend === 'down' ? 'text-red-500' : 
            'text-muted-foreground'
          }`}>
            {subtitle}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

// Componente principal
export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [summary, setSummary] = useState<PortfolioSummary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPortfolio()
  }, [])

  const fetchPortfolio = async () => {
    try {
      const response = await fetch('/api/portfolio')
      if (response.ok) {
        const data = await response.json()
        setSummary(data)
      }
    } catch (error) {
      console.error('Erro ao carregar portfolio:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 p-4 lg:p-8">
        {/* Header mobile */}
        <div className="flex items-center justify-between mb-6 lg:hidden">
          <button onClick={() => setSidebarOpen(true)}>
            <Menu className="h-6 w-6" />
          </button>
          <h1 className="text-xl font-bold">Dashboard</h1>
          <div className="w-6" />
        </div>

        <div className="hidden lg:block mb-6">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Visão geral do seu portfolio</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : !summary || summary.positions.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Wallet className="h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold mb-2">Bem-vindo ao Portfolio Renda!</h2>
              <p className="text-muted-foreground mb-4">
                Comece adicionando seus ativos para acompanhar seus investimentos.
              </p>
              <Link href="/ativos">
                <Button>
                  <Wallet className="mr-2 h-4 w-4" />
                  Adicionar Ativo
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Métricas principais */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
              <MetricCard
                title="Total Investido"
                value={formatCurrency(summary.totalInvested)}
                icon={Wallet}
              />
              <MetricCard
                title="Valor Atual"
                value={formatCurrency(summary.currentValue)}
                icon={TrendingUp}
              />
              <MetricCard
                title="Lucro/Prejuízo"
                value={formatCurrency(summary.totalProfitLoss)}
                subtitle={formatPercent(summary.totalProfitLossPercent)}
                trend={summary.totalProfitLoss >= 0 ? 'up' : 'down'}
                icon={summary.totalProfitLoss >= 0 ? TrendingUp : TrendingDown}
              />
              <MetricCard
                title="Qtd. Ativos"
                value={summary.positions.length.toString()}
                icon={PieChart}
              />
            </div>

            {/* Gráficos e tabela */}
            <div className="grid gap-6 lg:grid-cols-2 mb-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="h-5 w-5" />
                    Alocação por Tipo
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {Object.entries(summary.allocationByType).map(([type, percent]) => (
                      <div key={type} className="flex items-center justify-between">
                        <span className="text-sm">{type}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 h-2 bg-secondary rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-primary rounded-full"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium w-12 text-right">
                            {percent.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="h-5 w-5" />
                    Alocação por Setor
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {Object.entries(summary.allocationBySector).map(([sector, percent]) => (
                      <div key={sector} className="flex items-center justify-between">
                        <span className="text-sm truncate max-w-[150px]">{sector}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 h-2 bg-secondary rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-primary rounded-full"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium w-12 text-right">
                            {percent.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tabela de posições */}
            <Card>
              <CardHeader>
                <CardTitle>Posições Atuais</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ticker</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead className="text-right">Qtd.</TableHead>
                      <TableHead className="text-right">PM</TableHead>
                      <TableHead className="text-right">Atual</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead className="text-right">L/P</TableHead>
                      <TableHead className="text-right">%</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {summary.positions.map((position) => (
                      <TableRow key={position.assetId}>
                        <TableCell className="font-medium">{position.ticker}</TableCell>
                        <TableCell>{position.assetType}</TableCell>
                        <TableCell className="text-right">{position.quantity.toFixed(2)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(position.averagePrice)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(position.currentPrice)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(position.currentValue)}</TableCell>
                        <TableCell className={`text-right ${position.profitLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {formatCurrency(position.profitLoss)}
                        </TableCell>
                        <TableCell className={`text-right ${position.profitLossPercent >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {formatPercent(position.profitLossPercent)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  )
}

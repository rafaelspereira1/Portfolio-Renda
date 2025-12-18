'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  Menu,
  Wallet,
  Plus,
  Trash2
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
import { TransactionTypes, formatCurrency, formatDate } from '@/lib/types'

interface Asset {
  id: number
  ticker: string
  name: string
}

interface Transaction {
  id: number
  assetId: number
  transactionType: string
  quantity: number
  unitPrice: number
  totalValue: number
  fees: number
  transactionDate: string
  broker: string | null
  notes: string | null
  asset: Asset
}

export default function TransacoesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  
  // Form state
  const [assetId, setAssetId] = useState('')
  const [transactionType, setTransactionType] = useState('')
  const [quantity, setQuantity] = useState('')
  const [unitPrice, setUnitPrice] = useState('')
  const [fees, setFees] = useState('')
  const [transactionDate, setTransactionDate] = useState(new Date().toISOString().split('T')[0])
  const [broker, setBroker] = useState('')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    fetchTransactions()
    fetchAssets()
  }, [])

  const fetchTransactions = async () => {
    try {
      const response = await fetch('/api/transactions')
      if (response.ok) {
        const data = await response.json()
        setTransactions(data)
      }
    } catch (error) {
      console.error('Erro ao carregar transações:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAssets = async () => {
    try {
      const response = await fetch('/api/assets')
      if (response.ok) {
        const data = await response.json()
        setAssets(data)
      }
    } catch (error) {
      console.error('Erro ao carregar ativos:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assetId: parseInt(assetId),
          transactionType,
          quantity: parseFloat(quantity),
          unitPrice: parseFloat(unitPrice),
          fees: parseFloat(fees) || 0,
          transactionDate,
          broker: broker || null,
          notes: notes || null,
        }),
      })

      if (response.ok) {
        setAssetId('')
        setTransactionType('')
        setQuantity('')
        setUnitPrice('')
        setFees('')
        setBroker('')
        setNotes('')
        fetchTransactions()
      } else {
        const error = await response.json()
        alert(error.error || 'Erro ao criar transação')
      }
    } catch (error) {
      console.error('Erro ao criar transação:', error)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir esta transação?')) return
    
    try {
      const response = await fetch(`/api/transactions/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        fetchTransactions()
      }
    } catch (error) {
      console.error('Erro ao excluir transação:', error)
    }
  }

  const totalValue = (parseFloat(quantity) || 0) * (parseFloat(unitPrice) || 0)

  return (
    <div className="flex min-h-screen">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 p-4 lg:p-8">
        <div className="flex items-center justify-between mb-6 lg:hidden">
          <button onClick={() => setSidebarOpen(true)}>
            <Menu className="h-6 w-6" />
          </button>
          <h1 className="text-xl font-bold">Transações</h1>
          <div className="w-6" />
        </div>

        <div className="hidden lg:block mb-6">
          <h1 className="text-3xl font-bold">Transações</h1>
          <p className="text-muted-foreground">Registre suas compras e vendas</p>
        </div>

        <Tabs defaultValue="list" className="space-y-4">
          <TabsList>
            <TabsTrigger value="list">Histórico</TabsTrigger>
            <TabsTrigger value="new">Nova Transação</TabsTrigger>
          </TabsList>

          <TabsContent value="list">
            <Card>
              <CardHeader>
                <CardTitle>Histórico de Transações</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex items-center justify-center h-32">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : transactions.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    Nenhuma transação registrada.
                  </p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Data</TableHead>
                        <TableHead>Ticker</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead className="text-right">Qtd.</TableHead>
                        <TableHead className="text-right">Preço</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                        <TableHead className="text-right">Taxas</TableHead>
                        <TableHead>Corretora</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {transactions.map((transaction) => (
                        <TableRow key={transaction.id}>
                          <TableCell>{formatDate(transaction.transactionDate)}</TableCell>
                          <TableCell className="font-medium">{transaction.asset.ticker}</TableCell>
                          <TableCell>
                            <span className={transaction.transactionType === 'BUY' ? 'text-green-500' : 'text-red-500'}>
                              {TransactionTypes[transaction.transactionType as keyof typeof TransactionTypes] || transaction.transactionType}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">{transaction.quantity.toFixed(2)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(transaction.unitPrice)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(transaction.totalValue)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(transaction.fees)}</TableCell>
                          <TableCell>{transaction.broker || '-'}</TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(transaction.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="new">
            <Card>
              <CardHeader>
                <CardTitle>Registrar Nova Transação</CardTitle>
              </CardHeader>
              <CardContent>
                {assets.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground mb-4">
                      Cadastre um ativo primeiro antes de registrar transações.
                    </p>
                    <Link href="/ativos">
                      <Button>
                        <Wallet className="mr-2 h-4 w-4" />
                        Ir para Ativos
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="asset">Ativo *</Label>
                        <Select value={assetId} onValueChange={setAssetId} required>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o ativo" />
                          </SelectTrigger>
                          <SelectContent>
                            {assets.map((asset) => (
                              <SelectItem key={asset.id} value={asset.id.toString()}>
                                {asset.ticker} - {asset.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="type">Tipo *</Label>
                        <Select value={transactionType} onValueChange={setTransactionType} required>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o tipo" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="BUY">Compra</SelectItem>
                            <SelectItem value="SELL">Venda</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="date">Data *</Label>
                        <Input
                          id="date"
                          type="date"
                          value={transactionDate}
                          onChange={(e) => setTransactionDate(e.target.value)}
                          required
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="broker">Corretora</Label>
                        <Input
                          id="broker"
                          value={broker}
                          onChange={(e) => setBroker(e.target.value)}
                          placeholder="XP, Clear, etc."
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="quantity">Quantidade *</Label>
                        <Input
                          id="quantity"
                          type="number"
                          step="0.01"
                          min="0.01"
                          value={quantity}
                          onChange={(e) => setQuantity(e.target.value)}
                          placeholder="0"
                          required
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="unitPrice">Preço Unitário *</Label>
                        <Input
                          id="unitPrice"
                          type="number"
                          step="0.01"
                          min="0.01"
                          value={unitPrice}
                          onChange={(e) => setUnitPrice(e.target.value)}
                          placeholder="0.00"
                          required
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="fees">Taxas/Emolumentos</Label>
                        <Input
                          id="fees"
                          type="number"
                          step="0.01"
                          min="0"
                          value={fees}
                          onChange={(e) => setFees(e.target.value)}
                          placeholder="0.00"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="notes">Observações</Label>
                        <Input
                          id="notes"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Notas opcionais"
                        />
                      </div>
                    </div>
                    
                    {totalValue > 0 && (
                      <div className="p-4 bg-muted rounded-lg">
                        <p className="text-sm">
                          <strong>Total da operação:</strong> {formatCurrency(totalValue)}
                          {parseFloat(fees) > 0 && (
                            <> + {formatCurrency(parseFloat(fees))} (taxas) = {formatCurrency(totalValue + parseFloat(fees))}</>
                          )}
                        </p>
                      </div>
                    )}
                    
                    <Button type="submit">
                      <Plus className="mr-2 h-4 w-4" />
                      Registrar Transação
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

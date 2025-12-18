'use client'

import { useState, useEffect } from 'react'
import { 
  Menu,
  Plus,
  Trash2,
  RefreshCw,
  Search,
  Loader2,
  TrendingUp,
  TrendingDown
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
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
import { AssetTypes, formatCurrency } from '@/lib/types'

interface Asset {
  id: number
  ticker: string
  name: string
  assetType: string
  sector: string | null
  currency: string
  currentPrice?: { price: number } | null
}

interface TickerData {
  ticker: string
  name: string
  price: number
  suggestedType: string
}

export default function AtivosPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingQuotes, setUpdatingQuotes] = useState(false)
  const [searchingTicker, setSearchingTicker] = useState(false)
  const [tickerData, setTickerData] = useState<TickerData | null>(null)
  
  // Form state
  const [ticker, setTicker] = useState('')
  const [name, setName] = useState('')
  const [assetType, setAssetType] = useState('')
  const [sector, setSector] = useState('')
  const [currency, setCurrency] = useState('BRL')
  
  // Price update state
  const [prices, setPrices] = useState<Record<number, string>>({})

  useEffect(() => {
    fetchAssets()
  }, [])

  // Debounce para busca automática de ticker
  useEffect(() => {
    if (ticker.length >= 4) {
      const timeout = setTimeout(() => {
        searchTicker(ticker)
      }, 500)
      return () => clearTimeout(timeout)
    } else {
      setTickerData(null)
    }
  }, [ticker])

  const searchTicker = async (tickerToSearch: string) => {
    setSearchingTicker(true)
    try {
      const response = await fetch(`/api/quotes/${tickerToSearch}`)
      if (response.ok) {
        const data = await response.json()
        setTickerData(data)
        // Preencher automaticamente
        if (!name) setName(data.name)
        if (!assetType) setAssetType(data.suggestedType)
      } else {
        setTickerData(null)
      }
    } catch (error) {
      console.error('Erro ao buscar ticker:', error)
    } finally {
      setSearchingTicker(false)
    }
  }

  const handleUpdateAllQuotes = async () => {
    setUpdatingQuotes(true)
    try {
      const response = await fetch('/api/quotes', { method: 'POST' })
      if (response.ok) {
        const data = await response.json()
        alert(`${data.updated} preços atualizados com sucesso!`)
        fetchAssets()
      }
    } catch (error) {
      console.error('Erro ao atualizar cotações:', error)
      alert('Erro ao atualizar cotações')
    } finally {
      setUpdatingQuotes(false)
    }
  }

  const fetchAssets = async () => {
    try {
      const response = await fetch('/api/assets')
      if (response.ok) {
        const data = await response.json()
        setAssets(data)
        // Initialize prices
        const initialPrices: Record<number, string> = {}
        data.forEach((asset: Asset) => {
          initialPrices[asset.id] = asset.currentPrice?.price?.toString() || ''
        })
        setPrices(initialPrices)
      }
    } catch (error) {
      console.error('Erro ao carregar ativos:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Capturar o preço antes de qualquer mudança de estado
    const currentTickerPrice = tickerData?.price || 0
    
    try {
      const response = await fetch('/api/assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticker,
          name,
          assetType,
          sector: sector || null,
          currency,
        }),
      })

      if (response.ok) {
        const newAsset = await response.json()
        console.log('Ativo criado:', newAsset, 'Preço encontrado:', currentTickerPrice)
        
        // Se encontrou preço na API, salvar automaticamente
        if (currentTickerPrice > 0) {
          const priceResponse = await fetch(`/api/assets/${newAsset.id}/price`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ price: currentTickerPrice }),
          })
          console.log('Resposta atualização preço:', priceResponse.ok)
        }
        
        setTicker('')
        setName('')
        setAssetType('')
        setSector('')
        setTickerData(null)
        fetchAssets()
      } else {
        const error = await response.json()
        alert(error.error || 'Erro ao criar ativo')
      }
    } catch (error) {
      console.error('Erro ao criar ativo:', error)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este ativo?')) return
    
    try {
      const response = await fetch(`/api/assets/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        fetchAssets()
      }
    } catch (error) {
      console.error('Erro ao excluir ativo:', error)
    }
  }

  const handleUpdatePrices = async () => {
    try {
      for (const [assetId, priceStr] of Object.entries(prices)) {
        const price = parseFloat(priceStr)
        if (price > 0) {
          await fetch(`/api/assets/${assetId}/price`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ price }),
          })
        }
      }
      alert('Preços atualizados com sucesso!')
      fetchAssets()
    } catch (error) {
      console.error('Erro ao atualizar preços:', error)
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
          <h1 className="text-xl font-bold">Ativos</h1>
          <div className="w-6" />
        </div>

        <div className="hidden lg:block mb-6">
          <h1 className="text-3xl font-bold">Ativos</h1>
          <p className="text-muted-foreground">Gerencie seus ativos</p>
        </div>

        <Tabs defaultValue="list" className="space-y-4">
          <TabsList>
            <TabsTrigger value="list">Lista de Ativos</TabsTrigger>
            <TabsTrigger value="new">Novo Ativo</TabsTrigger>
            <TabsTrigger value="prices">Atualizar Preços</TabsTrigger>
          </TabsList>

          <TabsContent value="list">
            <Card>
              <CardHeader>
                <CardTitle>Ativos Cadastrados</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex items-center justify-center h-32">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : assets.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    Nenhum ativo cadastrado.
                  </p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Ticker</TableHead>
                        <TableHead>Nome</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Setor</TableHead>
                        <TableHead>Moeda</TableHead>
                        <TableHead className="text-right">Preço Atual</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {assets.map((asset) => (
                        <TableRow key={asset.id}>
                          <TableCell className="font-medium">{asset.ticker}</TableCell>
                          <TableCell>{asset.name}</TableCell>
                          <TableCell>{AssetTypes[asset.assetType as keyof typeof AssetTypes] || asset.assetType}</TableCell>
                          <TableCell>{asset.sector || '-'}</TableCell>
                          <TableCell>{asset.currency}</TableCell>
                          <TableCell className="text-right">
                            {asset.currentPrice ? formatCurrency(asset.currentPrice.price, asset.currency) : '-'}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(asset.id)}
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
                <CardTitle>Cadastrar Novo Ativo</CardTitle>
                <CardDescription>
                  Digite o ticker para buscar automaticamente os dados do ativo (B3)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="ticker">Ticker *</Label>
                      <div className="relative">
                        <Input
                          id="ticker"
                          value={ticker}
                          onChange={(e) => setTicker(e.target.value.toUpperCase())}
                          placeholder="PETR4"
                          required
                        />
                        {searchingTicker && (
                          <Loader2 className="absolute right-3 top-2.5 h-4 w-4 animate-spin text-muted-foreground" />
                        )}
                      </div>
                      {tickerData && (
                        <div className="text-xs text-green-500 flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" />
                          Encontrado: {formatCurrency(tickerData.price)}
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="name">Nome *</Label>
                      <Input
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Petrobras PN"
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="assetType">Tipo *</Label>
                      <Select value={assetType} onValueChange={setAssetType} required>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(AssetTypes).map(([key, value]) => (
                            <SelectItem key={key} value={key}>{value}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="sector">Setor</Label>
                      <Input
                        id="sector"
                        value={sector}
                        onChange={(e) => setSector(e.target.value)}
                        placeholder="Petróleo e Gás"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="currency">Moeda</Label>
                      <Select value={currency} onValueChange={setCurrency}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="BRL">BRL</SelectItem>
                          <SelectItem value="USD">USD</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <Button type="submit">
                    <Plus className="mr-2 h-4 w-4" />
                    Salvar Ativo
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="prices">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Atualizar Preços Atuais</CardTitle>
                    <CardDescription>
                      Atualize automaticamente via Brapi ou manualmente
                    </CardDescription>
                  </div>
                  <Button 
                    onClick={handleUpdateAllQuotes} 
                    disabled={updatingQuotes || assets.length === 0}
                    variant="outline"
                  >
                    {updatingQuotes ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCw className="mr-2 h-4 w-4" />
                    )}
                    Buscar Cotações (B3)
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 p-3 mb-4">
                  <p className="text-sm text-blue-600 dark:text-blue-400">
                    💡 <strong>Dica:</strong> Clique em "Buscar Cotações" para atualizar automaticamente os preços dos ativos brasileiros (B3) usando a API da Brapi.
                  </p>
                </div>
                
                {assets.length === 0 ? (
                  <p className="text-muted-foreground">Nenhum ativo cadastrado.</p>
                ) : (
                  <div className="space-y-4">
                    {assets.map((asset) => (
                      <div key={asset.id} className="flex items-center gap-4">
                        <Label className="w-48">{asset.ticker} - {asset.name}</Label>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          value={prices[asset.id] || ''}
                          onChange={(e) => setPrices({...prices, [asset.id]: e.target.value})}
                          placeholder="0.00"
                          className="w-32"
                        />
                      </div>
                    ))}
                    
                    <Button onClick={handleUpdatePrices}>
                      Salvar Preços Manualmente
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

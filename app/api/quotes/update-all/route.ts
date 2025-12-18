import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getQuotes } from '@/lib/services/quote-service'

// Intervalo mínimo entre atualizações (6 horas em ms)
const MIN_UPDATE_INTERVAL = 6 * 60 * 60 * 1000

// POST - Atualiza cotações de todos os ativos
export async function POST() {
  try {
    // Buscar todos os ativos com sua última atualização
    const assets = await prisma.asset.findMany({
      include: { currentPrice: true },
    })

    if (assets.length === 0) {
      return NextResponse.json({ 
        message: 'Nenhum ativo cadastrado',
        updated: 0 
      })
    }

    // Buscar cotações de todos os ativos
    const tickers = assets.map(a => a.ticker)
    const quotes = await getQuotes(tickers)

    // Atualizar preços no banco
    let updatedCount = 0
    const now = new Date()
    
    for (const asset of assets) {
      const quote = quotes.find(q => q.symbol.toUpperCase().replace('.SA', '') === asset.ticker.toUpperCase())
      
      if (quote && quote.regularMarketPrice > 0) {
        await prisma.currentPrice.upsert({
          where: { assetId: asset.id },
          update: { 
            price: quote.regularMarketPrice,
            lastUpdated: now
          },
          create: { 
            assetId: asset.id, 
            price: quote.regularMarketPrice,
            lastUpdated: now
          },
        })
        updatedCount++
      }
    }

    return NextResponse.json({ 
      message: `${updatedCount} de ${assets.length} ativos atualizados`,
      updated: updatedCount,
      total: assets.length,
      timestamp: now.toISOString()
    })
  } catch (error) {
    console.error('Erro ao atualizar cotações:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

// GET - Verifica se precisa atualizar e retorna info
export async function GET() {
  try {
    // Buscar a última atualização
    const lastUpdate = await prisma.currentPrice.findFirst({
      orderBy: { lastUpdated: 'desc' },
      select: { lastUpdated: true }
    })

    const now = new Date()
    const lastUpdateTime = lastUpdate?.lastUpdated || new Date(0)
    const timeSinceUpdate = now.getTime() - lastUpdateTime.getTime()
    const needsUpdate = timeSinceUpdate >= MIN_UPDATE_INTERVAL

    return NextResponse.json({
      lastUpdate: lastUpdateTime.toISOString(),
      timeSinceUpdateMinutes: Math.floor(timeSinceUpdate / 60000),
      needsUpdate,
      nextUpdateIn: needsUpdate ? 0 : Math.ceil((MIN_UPDATE_INTERVAL - timeSinceUpdate) / 60000)
    })
  } catch (error) {
    console.error('Erro ao verificar status:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

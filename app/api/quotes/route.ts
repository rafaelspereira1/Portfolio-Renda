import { NextResponse } from 'next/server'
import { getQuotes } from '@/lib/services/quote-service'
import prisma from '@/lib/prisma'

// GET - Buscar cotações atuais para todos os ativos
export async function GET() {
  try {
    // Buscar todos os ativos cadastrados
    const assets = await prisma.asset.findMany({
      select: {
        id: true,
        ticker: true,
        name: true,
        assetType: true,
        currency: true,
      },
    })

    if (assets.length === 0) {
      return NextResponse.json({ quotes: [], updated: 0 })
    }

    // Separar ativos BRL (brasileiros) para buscar na Brapi
    const brazilianTickers = assets
      .filter(a => a.currency === 'BRL')
      .map(a => a.ticker)

    // Buscar cotações na API
    let quotes: Record<string, number> = {}
    
    if (brazilianTickers.length > 0) {
      try {
        const brapiQuotes = await getQuotes(brazilianTickers)
        brapiQuotes.forEach(q => {
          quotes[q.symbol] = q.regularMarketPrice
        })
      } catch (error) {
        console.error('Erro ao buscar cotações da Brapi:', error)
      }
    }

    return NextResponse.json({
      quotes,
      assetsCount: assets.length,
      quotesFound: Object.keys(quotes).length,
    })
  } catch (error) {
    console.error('Erro ao buscar cotações:', error)
    return NextResponse.json({ error: 'Erro ao buscar cotações' }, { status: 500 })
  }
}

// POST - Atualizar preços de todos os ativos com cotações da API
export async function POST() {
  try {
    const assets = await prisma.asset.findMany({
      select: { id: true, ticker: true, currency: true },
    })

    const brazilianTickers = assets
      .filter(a => a.currency === 'BRL')
      .map(a => a.ticker)

    if (brazilianTickers.length === 0) {
      return NextResponse.json({ message: 'Nenhum ativo brasileiro encontrado', updated: 0 })
    }

    // Buscar cotações
    const brapiQuotes = await getQuotes(brazilianTickers)
    const quotesMap = new Map(brapiQuotes.map(q => [q.symbol, q.regularMarketPrice]))

    // Atualizar preços no banco
    let updated = 0
    for (const asset of assets) {
      const price = quotesMap.get(asset.ticker)
      if (price) {
        await prisma.currentPrice.upsert({
          where: { assetId: asset.id },
          update: { price },
          create: { assetId: asset.id, price },
        })
        updated++
      }
    }

    return NextResponse.json({
      message: `Preços atualizados com sucesso`,
      updated,
      total: assets.length,
    })
  } catch (error) {
    console.error('Erro ao atualizar cotações:', error)
    return NextResponse.json({ error: 'Erro ao atualizar cotações' }, { status: 500 })
  }
}

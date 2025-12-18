import { NextRequest, NextResponse } from 'next/server'
import { getQuote, detectAssetType, formatAssetName } from '@/lib/services/quote-service'

// GET - Buscar dados de um ativo por ticker
export async function GET(
  request: NextRequest,
  { params }: { params: { ticker: string } }
) {
  try {
    const ticker = params.ticker.toUpperCase()
    
    const quote = await getQuote(ticker)
    
    if (!quote) {
      return NextResponse.json(
        { error: `Ativo ${ticker} não encontrado` },
        { status: 404 }
      )
    }

    return NextResponse.json({
      ticker: quote.symbol,
      name: formatAssetName(quote),
      price: quote.regularMarketPrice,
      change: quote.regularMarketChange,
      changePercent: quote.regularMarketChangePercent,
      currency: quote.currency || 'BRL',
      suggestedType: detectAssetType(quote.symbol),
      marketCap: quote.marketCap,
      volume: quote.regularMarketVolume,
      dayHigh: quote.regularMarketDayHigh,
      dayLow: quote.regularMarketDayLow,
      open: quote.regularMarketOpen,
      previousClose: quote.regularMarketPreviousClose,
      fiftyTwoWeekLow: quote.fiftyTwoWeekLow,
      fiftyTwoWeekHigh: quote.fiftyTwoWeekHigh,
      logo: quote.logoUrl,
      updatedAt: quote.regularMarketTime,
    })
  } catch (error) {
    console.error('Erro ao buscar ativo:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar dados do ativo' },
      { status: 500 }
    )
  }
}

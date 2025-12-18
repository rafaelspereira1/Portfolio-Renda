import { NextRequest, NextResponse } from 'next/server'
import { getPortfolioSummary } from '@/lib/services/portfolio-service'

export async function GET() {
  try {
    const summary = await getPortfolioSummary()
    return NextResponse.json(summary)
  } catch (error) {
    console.error('Erro ao buscar portfolio:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

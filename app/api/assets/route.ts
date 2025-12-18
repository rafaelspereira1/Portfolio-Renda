import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'

const assetSchema = z.object({
  ticker: z.string().min(1).max(10),
  name: z.string().min(1).max(100),
  assetType: z.string(),
  sector: z.string().optional().nullable(),
  currency: z.string().default('BRL'),
})

// GET - Lista todos os ativos
export async function GET() {
  try {
    const assets = await prisma.asset.findMany({
      include: { currentPrice: true },
      orderBy: { ticker: 'asc' },
    })
    return NextResponse.json(assets)
  } catch (error) {
    console.error('Erro ao buscar ativos:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

// POST - Cria novo ativo
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = assetSchema.parse(body)

    const existing = await prisma.asset.findUnique({
      where: { ticker: data.ticker.toUpperCase() },
    })

    if (existing) {
      return NextResponse.json(
        { error: 'Ativo já existe' },
        { status: 400 }
      )
    }

    const asset = await prisma.asset.create({
      data: {
        ticker: data.ticker.toUpperCase(),
        name: data.name,
        assetType: data.assetType,
        sector: data.sector,
        currency: data.currency,
      },
    })

    return NextResponse.json(asset, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Erro ao criar ativo:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

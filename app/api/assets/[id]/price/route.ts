import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'

interface RouteParams {
  params: Promise<{ id: string }>
}

const priceSchema = z.object({
  price: z.number().positive(),
})

// PUT - Atualiza preço atual do ativo
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const assetId = parseInt(id)
    const body = await request.json()
    const { price } = priceSchema.parse(body)

    const currentPrice = await prisma.currentPrice.upsert({
      where: { assetId },
      update: {
        price,
        lastUpdated: new Date(),
      },
      create: {
        assetId,
        price,
      },
    })

    return NextResponse.json(currentPrice)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Erro ao atualizar preço:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

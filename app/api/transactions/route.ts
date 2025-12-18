import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'

const transactionSchema = z.object({
  assetId: z.number().int().positive(),
  transactionType: z.enum(['BUY', 'SELL']),
  quantity: z.number().positive(),
  unitPrice: z.number().positive(),
  fees: z.number().min(0).default(0),
  transactionDate: z.string().transform((str) => new Date(str)),
  broker: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
})

// GET - Lista transações
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const assetId = searchParams.get('assetId')

    const where = assetId ? { assetId: parseInt(assetId) } : {}

    const transactions = await prisma.transaction.findMany({
      where,
      include: { asset: true },
      orderBy: { transactionDate: 'desc' },
    })

    return NextResponse.json(transactions)
  } catch (error) {
    console.error('Erro ao buscar transações:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

// POST - Cria nova transação
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = transactionSchema.parse(body)

    const totalValue = data.quantity * data.unitPrice

    const transaction = await prisma.transaction.create({
      data: {
        assetId: data.assetId,
        transactionType: data.transactionType,
        quantity: data.quantity,
        unitPrice: data.unitPrice,
        totalValue,
        fees: data.fees,
        transactionDate: data.transactionDate,
        broker: data.broker,
        notes: data.notes,
      },
      include: { asset: true },
    })

    return NextResponse.json(transaction, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Erro ao criar transação:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'

interface RouteParams {
  params: Promise<{ id: string }>
}

// GET - Busca ativo por ID
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const assetId = parseInt(id)
    
    const asset = await prisma.asset.findUnique({
      where: { id: assetId },
      include: { 
        currentPrice: true,
        transactions: { orderBy: { transactionDate: 'desc' } },
      },
    })

    if (!asset) {
      return NextResponse.json({ error: 'Ativo não encontrado' }, { status: 404 })
    }

    return NextResponse.json(asset)
  } catch (error) {
    console.error('Erro ao buscar ativo:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

// PUT - Atualiza ativo
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const assetId = parseInt(id)
    const body = await request.json()

    const asset = await prisma.asset.update({
      where: { id: assetId },
      data: {
        ticker: body.ticker?.toUpperCase(),
        name: body.name,
        assetType: body.assetType,
        sector: body.sector,
        currency: body.currency,
      },
    })

    return NextResponse.json(asset)
  } catch (error) {
    console.error('Erro ao atualizar ativo:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

// DELETE - Remove ativo
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const assetId = parseInt(id)

    await prisma.asset.delete({
      where: { id: assetId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Erro ao deletar ativo:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

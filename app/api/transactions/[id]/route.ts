import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

interface RouteParams {
  params: Promise<{ id: string }>
}

// DELETE - Remove transação
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const transactionId = parseInt(id)

    await prisma.transaction.delete({
      where: { id: transactionId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Erro ao deletar transação:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

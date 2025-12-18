import { NextRequest, NextResponse } from 'next/server'
import { calculateMonthlyTaxes, generateDarfInfo } from '@/lib/services/tax-service'
import { z } from 'zod'

const taxQuerySchema = z.object({
  year: z.coerce.number().int().min(2000).max(2100),
  month: z.coerce.number().int().min(1).max(12),
  accumulatedSwingLoss: z.coerce.number().min(0).default(0),
  accumulatedDayTradeLoss: z.coerce.number().min(0).default(0),
})

// GET - Calcula impostos do mês
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    const params = taxQuerySchema.parse({
      year: searchParams.get('year') || new Date().getFullYear(),
      month: searchParams.get('month') || new Date().getMonth() + 1,
      accumulatedSwingLoss: searchParams.get('accumulatedSwingLoss') || 0,
      accumulatedDayTradeLoss: searchParams.get('accumulatedDayTradeLoss') || 0,
    })

    const summary = await calculateMonthlyTaxes(
      params.year,
      params.month,
      params.accumulatedSwingLoss,
      params.accumulatedDayTradeLoss
    )

    const darfInfo = generateDarfInfo(summary)

    return NextResponse.json({
      summary,
      darfInfo,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Erro ao calcular impostos:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

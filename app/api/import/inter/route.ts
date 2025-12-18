import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { parseInterBrokerageNote, detectAssetType } from '@/lib/services/inter-import-service'
import { getQuote } from '@/lib/services/quote-service'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    
    if (!file) {
      return NextResponse.json(
        { error: 'Nenhum arquivo enviado' },
        { status: 400 }
      )
    }
    
    // Validar extensão
    const fileName = file.name.toLowerCase()
    if (!fileName.endsWith('.xls') && !fileName.endsWith('.xlsx')) {
      return NextResponse.json(
        { error: 'Arquivo deve ser .xls ou .xlsx' },
        { status: 400 }
      )
    }
    
    // Ler arquivo
    const buffer = Buffer.from(await file.arrayBuffer())
    
    // Parsear nota de corretagem
    const result = parseInterBrokerageNote(buffer)
    
    if (!result.success) {
      return NextResponse.json(
        { error: 'Erro ao processar arquivo', details: result.errors },
        { status: 400 }
      )
    }
    
    if (result.transactions.length === 0) {
      return NextResponse.json(
        { error: 'Nenhuma transação encontrada no arquivo', details: result.errors },
        { status: 400 }
      )
    }
    
    // Processar cada transação
    const imported = {
      assetsCreated: 0,
      transactionsCreated: 0,
      errors: [] as string[]
    }
    
    for (const tx of result.transactions) {
      try {
        // Verificar se ativo existe ou criar
        let asset = await prisma.asset.findUnique({
          where: { ticker: tx.ticker }
        })
        
        if (!asset) {
          // Tentar buscar informações do ativo na API
          let assetName = tx.ticker
          const assetType = detectAssetType(tx.ticker)
          
          try {
            const quoteData = await getQuote(tx.ticker)
            if (quoteData) {
              assetName = quoteData.shortName || quoteData.longName || tx.ticker
              
              // Salvar preço atual
              asset = await prisma.asset.create({
                data: {
                  ticker: tx.ticker,
                  name: assetName,
                  assetType,
                  currency: 'BRL',
                }
              })
              
              if (quoteData.regularMarketPrice > 0) {
                await prisma.currentPrice.create({
                  data: {
                    assetId: asset.id,
                    price: quoteData.regularMarketPrice
                  }
                })
              }
            } else {
              // Criar sem cotação
              asset = await prisma.asset.create({
                data: {
                  ticker: tx.ticker,
                  name: assetName,
                  assetType,
                  currency: 'BRL',
                }
              })
            }
          } catch {
            // Criar sem cotação se API falhar
            asset = await prisma.asset.create({
              data: {
                ticker: tx.ticker,
                name: assetName,
                assetType,
                currency: 'BRL',
              }
            })
          }
          
          imported.assetsCreated++
        }
        
        // Criar transação
        await prisma.transaction.create({
          data: {
            assetId: asset.id,
            transactionType: tx.operacao === 'C' ? 'BUY' : 'SELL',
            quantity: tx.quantidade,
            unitPrice: tx.precoUnitario,
            totalValue: tx.valorTotal,
            transactionDate: tx.dataOperacao,
            broker: 'Banco Inter',
            notes: `Nota: ${tx.numeroNota}${tx.observacao ? ` - ${tx.observacao}` : ''}`
          }
        })
        
        imported.transactionsCreated++
        
      } catch (error) {
        imported.errors.push(
          `Erro ao processar ${tx.ticker}: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
        )
      }
    }
    
    return NextResponse.json({
      success: true,
      message: `Importação concluída: ${imported.transactionsCreated} transações importadas`,
      summary: result.summary,
      imported,
      parseErrors: result.errors
    })
    
  } catch (error) {
    console.error('Erro na importação:', error)
    return NextResponse.json(
      { error: 'Erro interno ao processar importação' },
      { status: 500 }
    )
  }
}

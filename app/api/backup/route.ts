import { NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import { join } from 'path'

export async function GET() {
  try {
    const dbPath = join(process.cwd(), 'prisma', 'portfolio.db')
    const buffer = await readFile(dbPath)
    
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="portfolio-backup-${new Date().toISOString().split('T')[0]}.db"`,
      },
    })
  } catch (error) {
    console.error('Erro ao criar backup:', error)
    return NextResponse.json({ error: 'Erro ao criar backup' }, { status: 500 })
  }
}

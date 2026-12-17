import { NextRequest, NextResponse } from 'next/server'
import { cms } from '@/lib/cms'

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('q')?.trim()

  if (!query || query.length < 2) {
    return NextResponse.json({ results: [] })
  }

  try {
    const results = await cms.products.search(query)
    return NextResponse.json({ results })
  } catch (error) {
    console.error('[Search API] Error:', error)
    return NextResponse.json({ results: [], error: 'Search failed' }, { status: 500 })
  }
}

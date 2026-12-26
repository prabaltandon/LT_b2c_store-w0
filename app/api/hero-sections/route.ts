import { NextResponse } from 'next/server'
import { getHeroSlides } from '@/lib/db-queries'

export async function GET() {
  try {
    const slides = await getHeroSlides()
    return NextResponse.json(
      { slides },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
        },
      }
    )
  } catch (error) {
    console.error('[HERO-SECTIONS API] Error:', error)
    return NextResponse.json({ error: 'Failed to fetch hero slides', slides: [] }, { status: 500 })
  }
}

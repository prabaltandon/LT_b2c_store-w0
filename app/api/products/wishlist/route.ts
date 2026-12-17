import { NextRequest, NextResponse } from 'next/server'
import { cms } from '@/lib/cms'

export async function GET(request: NextRequest) {
  try {
    const productIds = request.nextUrl.searchParams.get('ids')

    if (!productIds) {
      return NextResponse.json({ products: [] })
    }

    const ids = productIds
      .split(',')
      .map((id) => id.trim())
      .filter((id) => id.length > 0)

    if (ids.length === 0) {
      return NextResponse.json({ products: [] })
    }

    const products = await cms.products.getByIds(ids)

    return NextResponse.json(
      { products },
      {
        headers: {
          'Cache-Control': 'private, s-maxage=60, stale-while-revalidate=300',
        },
      }
    )
  } catch (error) {
    console.error('[WISHLIST-API] Error fetching wishlist products:', error)
    return NextResponse.json(
      {
        error: 'Failed to fetch wishlist products',
        details: error instanceof Error ? error.message : String(error),
        products: [],
      },
      { status: 500 }
    )
  }
}

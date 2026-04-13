import { NextRequest, NextResponse } from 'next/server'
import { cmsReadClient } from '@/lib/cms/config/client'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const productIds = searchParams.get('ids')

    if (!productIds) {
      return NextResponse.json({ products: [] })
    }

    // Parse the product IDs (comma-separated)
    const ids = productIds.split(',').filter(id => id.trim())

    if (ids.length === 0) {
      return NextResponse.json({ products: [] })
    }

    console.log('[v0] Fetching wishlist products by IDs:', ids)

    // Query products by _id, id field, or slug - using complete product fragment
    const query = `
      *[_type == "product" && (_id in $productIds || id in $productIds || slug.current in $productIds)] {
        _id,
        _type,
        id,
        name,
        slug,
        price,
        color,
        category,
        gender,
        featured,
        image,
        images,
        fallbackImage,
        productDescription,
        designDescription,
        fabricQuality,
        whyYouWillLoveIt,
        stylingSuggestions,
        sizeGuide,
        washCare,
        perfectFor,
        materials,
        sizeInventory,
        amazonLink,
        reviews,
        _createdAt,
        _updatedAt
      }
    `

    const products = await cmsReadClient.fetch(query, { productIds: ids })
    console.log('[v0] Fetched', products.length, 'wishlist products from', ids.length, 'IDs')

    return NextResponse.json(
      { products },
      {
        headers: {
          'Cache-Control': 'private, s-maxage=60, stale-while-revalidate=300',
        },
      }
    )
  } catch (error) {
    console.error('[v0] Error fetching wishlist products:', error)
    return NextResponse.json(
      { error: 'Failed to fetch wishlist products', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

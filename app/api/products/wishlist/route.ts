import { NextRequest, NextResponse } from 'next/server'
import { cmsReadClient } from '@/lib/cms/config/client'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const productIds = searchParams.get('ids')

    console.log('[v0] [WISHLIST-API] Wishlist products API called')
    console.log('[v0] [WISHLIST-API] Raw IDs param:', productIds)

    if (!productIds) {
      console.log('[v0] [WISHLIST-API] No product IDs provided, returning empty')
      return NextResponse.json({ products: [] })
    }

    // Parse the product IDs (comma-separated)
    const ids = productIds.split(',').filter(id => {
      const trimmed = id.trim()
      console.log(`[v0] [WISHLIST-API] Processing ID: "${id}" -> "${trimmed}"`)
      return trimmed.length > 0
    })

    console.log('[v0] [WISHLIST-API] Parsed IDs array:', ids)
    console.log('[v0] [WISHLIST-API] IDs count:', ids.length)

    if (ids.length === 0) {
      console.log('[v0] [WISHLIST-API] No valid product IDs, returning empty')
      return NextResponse.json({ products: [] })
    }

    // Log each ID
    ids.forEach((id, index) => {
      console.log(`[v0] [WISHLIST-API] ID[${index}]: "${id}" (length: ${id.length})`)
    })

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

    console.log('[v0] [WISHLIST-API] Executing GROQ query with', ids.length, 'product IDs')
    console.log('[v0] [WISHLIST-API] Query parameter $productIds:', ids)

    const products = await cmsReadClient.fetch(query, { productIds: ids })
    
    console.log('[v0] [WISHLIST-API] Query result products count:', products?.length || 0)
    
    if (products && products.length > 0) {
      console.log('[v0] [WISHLIST-API] Fetched products:')
      products.forEach((p: any, index: number) => {
        console.log(`  [${index}]: ID=${p._id}, name="${p.name}", gender="${p.gender}", price=${p.price}`)
      })
      console.log('[v0] [WISHLIST-API] First product structure:')
      console.log(JSON.stringify(products[0], null, 2))
    } else {
      console.log('[v0] [WISHLIST-API] No products found in database')
      console.log('[v0] [WISHLIST-API] Trying to debug: checking if any of the IDs match')
      
      // Try fetching without filters to see what's in the database
      const debugQuery = `*[_type == "product"] { _id, id, name, slug } | [0..5]`
      const debugProducts = await cmsReadClient.fetch(debugQuery)
      console.log('[v0] [WISHLIST-API] Sample products in database:')
      debugProducts.forEach((p: any, index: number) => {
        console.log(`  [${index}]: _id="${p._id}", id="${p.id}", name="${p.name}", slug="${p.slug?.current || 'N/A'}"`)
      })
    }

    console.log('[v0] [WISHLIST-API] Returning', products?.length || 0, 'products')

    return NextResponse.json(
      { products: products || [] },
      {
        headers: {
          'Cache-Control': 'private, s-maxage=60, stale-while-revalidate=300',
        },
      }
    )
  } catch (error) {
    console.error('[v0] [WISHLIST-API] Error fetching wishlist products:', error)
    console.error('[v0] [WISHLIST-API] Error details:', error instanceof Error ? error.message : String(error))
    console.error('[v0] [WISHLIST-API] Full error:', error)
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch wishlist products', 
        details: error instanceof Error ? error.message : String(error),
        products: []
      },
      { status: 500 }
    )
  }
}

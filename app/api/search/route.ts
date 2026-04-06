import { cmsReadClient } from '@/lib/cms/config/client'
import { NextRequest, NextResponse } from 'next/server'

interface SearchResult {
  _id: string
  _type: string
  name: string
  color?: string
  category?: string
  gender?: string
  price?: number
  image?: {
    asset?: {
      _ref: string
      url?: string
    }
  }
  slug?: {
    current: string
  }
  fallbackImage?: string
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get('q')

  if (!query || query.length < 5) {
    return NextResponse.json({ results: [] })
  }

  try {
    // Create a lowercase query for case-insensitive search
    const lowerQuery = query.toLowerCase()

    const sanityQuery = `
      *[_type == "product" && (
        lower(name) match $query + "*" || 
        lower(color) match $query + "*" ||
        lower(category) match $query + "*"
      )] | order(_createdAt desc) {
        _id,
        _type,
        name,
        color,
        category,
        gender,
        price,
        image {
          asset-> {
            _id,
            url
          }
        },
        slug,
        fallbackImage
      }[0...20]
    `

    const results = await cmsReadClient.fetch<SearchResult[]>(
      sanityQuery,
      { query: lowerQuery },
      { next: { revalidate: 60 } }
    )

    return NextResponse.json({ results })
  } catch (error) {
    console.error('[v0] Search API: Error', error)
    return NextResponse.json({ results: [], error: 'Search failed' }, { status: 500 })
  }
}

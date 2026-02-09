import { client } from '@/sanity/lib/client'
import { NextRequest, NextResponse } from 'next/server'

interface SearchResult {
  _id: string
  _type: string
  title: string
  description?: string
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
  color?: string
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get('q')

  if (!query || query.length < 5) {
    return NextResponse.json({ results: [] })
  }

  try {
    console.log('[v0] Search API: Searching for:', query)

    const sanityQuery = `
      *[_type == "product" && (title match $query + "*" || description match $query + "*")] {
        _id,
        _type,
        title,
        description,
        image {
          asset-> {
            _id,
            url
          }
        },
        slug,
        fallbackImage,
        color
      }[0...10]
    `

    const results = await client.fetch<SearchResult[]>(
      sanityQuery,
      { query },
      { next: { revalidate: 60 } }
    )

    console.log('[v0] Search API: Found', results.length, 'results')

    return NextResponse.json({ results })
  } catch (error) {
    console.error('[v0] Search API: Error', error)
    return NextResponse.json({ results: [], error: 'Search failed' }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { cmsReadClient } from '@/lib/cms/config/client'
import { GET_USER_BY_CLERK_ID } from '@/lib/cms/queries/groq'

// Direct Sanity query endpoint (bypasses caching for debugging)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const clerkId = searchParams.get('clerkId')

    if (!clerkId) {
      return NextResponse.json({ error: 'Missing clerkId parameter' }, { status: 400 })
    }

    console.log('[v0] [DEBUG-QUERY] Direct Sanity query - clerkId:', clerkId)
    console.log('[v0] [DEBUG-QUERY] Query to execute:', GET_USER_BY_CLERK_ID)

    // Query with NO cache to bypass CDN issues
    const data = await cmsReadClient.fetch(GET_USER_BY_CLERK_ID, { clerkId }, {
      cache: 'no-cache', // Bypass cache
    })

    console.log('[v0] [DEBUG-QUERY] Query result:', {
      dataReceived: !!data,
      dataType: typeof data,
      isNull: data === null,
      data: JSON.stringify(data, null, 2),
    })

    return NextResponse.json({
      query: GET_USER_BY_CLERK_ID,
      params: { clerkId },
      result: data,
      resultReceived: !!data,
    })
  } catch (error) {
    console.error('[v0] [DEBUG-QUERY] Error:', error)
    return NextResponse.json(
      { error: 'Query failed', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { cmsReadClient } from '@/lib/cms/config/client'
import { GET_USER_BY_CLERK_ID } from '@/lib/cms/queries/groq'

// Direct Sanity query endpoint (disabled in production, restricted to authenticated user)
export async function GET(request: NextRequest) {
  try {
    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const requestedClerkId = searchParams.get('clerkId')
    if (requestedClerkId && requestedClerkId !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Query with NO cache to bypass CDN issues
    const data = await cmsReadClient.fetch(GET_USER_BY_CLERK_ID, { clerkId: userId }, {
      cache: 'no-cache',
    })

    return NextResponse.json({
      query: GET_USER_BY_CLERK_ID,
      params: { clerkId: userId },
      result: data,
      resultReceived: !!data,
    })
  } catch (error) {
    console.error('[DEBUG-QUERY] Error:', error)
    return NextResponse.json(
      { error: 'Query failed', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

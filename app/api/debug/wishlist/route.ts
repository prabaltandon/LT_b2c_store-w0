import { auth } from '@clerk/nextjs/server'
import { getCmsWriteClient } from '@/lib/cms'
import { NextResponse } from 'next/server'

/**
 * Debug endpoint to diagnose wishlist issues (disabled in production)
 * GET /api/debug/wishlist - Shows detailed wishlist data for current user
 */
export async function GET() {
  try {
    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const sanityWriteClient = getCmsWriteClient()

    const specificUser = await sanityWriteClient.fetch<{
      _id: string
      _type: string
      clerkId: string
      wishlist?: unknown
    } | null>(
      `*[_type == "user" && clerkId == $clerkId][0] { _id, _type, clerkId, wishlist }`,
      { clerkId: userId }
    )

    const debugReport = {
      userId,
      specificUser: specificUser || null,
      wishlistAnalysis: {
        exists: !!specificUser?.wishlist,
        isArray: Array.isArray(specificUser?.wishlist),
        value: specificUser?.wishlist,
        length: Array.isArray(specificUser?.wishlist) ? specificUser.wishlist.length : 0,
        type: typeof specificUser?.wishlist,
      },
    }

    return NextResponse.json(debugReport)
  } catch (error) {
    console.error('[DEBUG-WISHLIST] Error:', error)
    return NextResponse.json(
      {
        error: 'Debug query failed',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}

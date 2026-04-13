import { auth } from '@clerk/nextjs/server'
import { sanityWriteClient } from '@/lib/sanity-write'
import { NextResponse, type NextRequest } from 'next/server'

/**
 * Debug endpoint to diagnose wishlist issues
 * GET /api/debug/wishlist - Shows detailed wishlist data for current user
 */
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()

    console.log('[v0] [DEBUG-WISHLIST] Debug endpoint called')
    console.log('[v0] [DEBUG-WISHLIST] Auth userId:', userId)

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Query 1: Get user with all fields
    console.log('[v0] [DEBUG-WISHLIST] Query 1: Fetching full user document')
    const fullUser = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0]`,
      { clerkId: userId }
    )

    console.log('[v0] [DEBUG-WISHLIST] Full user result:', JSON.stringify(fullUser, null, 2))

    // Query 2: Get user with only specific fields
    console.log('[v0] [DEBUG-WISHLIST] Query 2: Fetching user with specific fields')
    const specificUser = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0] { _id, _type, clerkId, wishlist }`,
      { clerkId: userId }
    )

    console.log('[v0] [DEBUG-WISHLIST] Specific user result:', JSON.stringify(specificUser, null, 2))

    // Query 3: Count all users
    console.log('[v0] [DEBUG-WISHLIST] Query 3: Counting users')
    const userCount = await sanityWriteClient.fetch(`count(*[_type == "user"])`)
    console.log('[v0] [DEBUG-WISHLIST] Total users in database:', userCount)

    // Query 4: Get sample users
    console.log('[v0] [DEBUG-WISHLIST] Query 4: Fetching sample users')
    const sampleUsers = await sanityWriteClient.fetch(
      `*[_type == "user"] | [0..3] { _id, clerkId, "wishlistLength": count(wishlist) }`
    )
    console.log('[v0] [DEBUG-WISHLIST] Sample users:', JSON.stringify(sampleUsers, null, 2))

    // Build debug report
    const debugReport = {
      userId,
      fullUser: fullUser || null,
      specificUser: specificUser || null,
      userCount,
      sampleUsers,
      wishlistAnalysis: {
        exists: !!specificUser?.wishlist,
        isArray: Array.isArray(specificUser?.wishlist),
        value: specificUser?.wishlist,
        length: (specificUser?.wishlist as any)?.length || 0,
        type: typeof specificUser?.wishlist,
      },
    }

    console.log('[v0] [DEBUG-WISHLIST] ===== DEBUG REPORT =====')
    console.log(JSON.stringify(debugReport, null, 2))
    console.log('[v0] [DEBUG-WISHLIST] ===== END DEBUG REPORT =====')

    return NextResponse.json(debugReport)
  } catch (error) {
    console.error('[v0] [DEBUG-WISHLIST] Error:', error)
    return NextResponse.json(
      {
        error: 'Debug query failed',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}

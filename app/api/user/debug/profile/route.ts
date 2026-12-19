import { NextRequest, NextResponse } from 'next/server'
import { isDevelopment } from '@/lib/environment'
import { auth } from '@clerk/nextjs/server'
import { cms } from '@/lib/cms'

/**
 * GET /api/user/debug/profile
 * 
 * Debug endpoint to fetch and log complete user profile from CMS
 * Shows all user data to diagnose issues with missing addresses, phone, etc.
 */
export async function GET(request: NextRequest) {
  try {
    if (!isDevelopment()) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch complete user from CMS
    const user = await cms.users.getByClerkId(userId)

    if (!user) {
      return NextResponse.json({
        found: false,
        message: 'User not found in CMS',
        clerkId: userId,
      })
    }

    // Return complete user data
    return NextResponse.json({
      found: true,
      user: {
        _id: user._id,
        clerkId: user.clerkId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.fullName,
        phone: user.phone,
        imageUrl: user.imageUrl,
        addresses: user.addresses || [],
        wishlist: user.wishlist || [],
        savedCart: user.savedCart || [],
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    })
  } catch (error) {
    console.error('[DEBUG-PROFILE] Error:', error)
    return NextResponse.json(
      { 
        error: 'Failed to fetch user profile',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}

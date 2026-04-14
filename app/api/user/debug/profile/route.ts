import { NextRequest, NextResponse } from 'next/server'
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
    const { userId } = await auth()

    console.log('[v0] [DEBUG-PROFILE] GET /api/user/debug/profile called, userId:', userId)

    if (!userId) {
      console.log('[v0] [DEBUG-PROFILE] No userId from auth')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch complete user from CMS
    console.log('[v0] [DEBUG-PROFILE] Fetching user from CMS with clerkId:', userId)
    const user = await cms.users.getByClerkId(userId)

    if (!user) {
      console.log('[v0] [DEBUG-PROFILE] User not found in CMS')
      return NextResponse.json({
        found: false,
        message: 'User not found in CMS',
        clerkId: userId,
      })
    }

    // Log complete user profile
    console.log('[v0] [DEBUG-PROFILE] ========== COMPLETE USER PROFILE FROM CMS ==========')
    console.log('[v0] [DEBUG-PROFILE] Document ID:', user._id)
    console.log('[v0] [DEBUG-PROFILE] Clerk ID:', user.clerkId)
    console.log('[v0] [DEBUG-PROFILE] Email:', user.email)
    console.log('[v0] [DEBUG-PROFILE] First Name:', user.firstName)
    console.log('[v0] [DEBUG-PROFILE] Last Name:', user.lastName)
    console.log('[v0] [DEBUG-PROFILE] Full Name:', user.fullName)
    console.log('[v0] [DEBUG-PROFILE] Phone:', user.phone || '(NO PHONE SET)')
    console.log('[v0] [DEBUG-PROFILE] Image URL:', user.imageUrl)
    console.log('[v0] [DEBUG-PROFILE] Addresses Count:', user.addresses?.length || 0)
    
    if (user.addresses && user.addresses.length > 0) {
      console.log('[v0] [DEBUG-PROFILE] Addresses Details:')
      user.addresses.forEach((addr, index) => {
        console.log(`[v0] [DEBUG-PROFILE]   [${index}] Label: ${addr.label}`)
        console.log(`[v0] [DEBUG-PROFILE]       Street: ${addr.street}`)
        console.log(`[v0] [DEBUG-PROFILE]       City: ${addr.city}`)
        console.log(`[v0] [DEBUG-PROFILE]       State: ${addr.state}`)
        console.log(`[v0] [DEBUG-PROFILE]       Postal: ${addr.postalCode}`)
        console.log(`[v0] [DEBUG-PROFILE]       Country: ${addr.country}`)
        console.log(`[v0] [DEBUG-PROFILE]       Default: ${addr.isDefault}`)
      })
    } else {
      console.log('[v0] [DEBUG-PROFILE] NO ADDRESSES FOUND')
    }

    console.log('[v0] [DEBUG-PROFILE] Wishlist Count:', user.wishlist?.length || 0)
    console.log('[v0] [DEBUG-PROFILE] Cart Items Count:', user.cart?.length || 0)
    console.log('[v0] [DEBUG-PROFILE] Created At:', user.createdAt)
    console.log('[v0] [DEBUG-PROFILE] Updated At:', user.updatedAt)
    console.log('[v0] [DEBUG-PROFILE] ====================================================')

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
        cart: user.cart || [],
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    })
  } catch (error) {
    console.error('[v0] [DEBUG-PROFILE] Error:', error)
    return NextResponse.json(
      { 
        error: 'Failed to fetch user profile',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}

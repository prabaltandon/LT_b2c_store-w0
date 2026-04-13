import { auth } from '@clerk/nextjs/server'
import { sanityWriteClient } from '@/lib/sanity-write'
import { NextResponse, type NextRequest } from 'next/server'

// GET - Fetch user's wishlist
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()

    console.log('[v0] [USER-WISHLIST-API] GET /api/user/wishlist called')
    console.log('[v0] [USER-WISHLIST-API] Auth userId:', userId)

    if (!userId) {
      console.log('[v0] [USER-WISHLIST-API] No userId from auth, returning 401')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('[v0] [USER-WISHLIST-API] Fetching wishlist for user:', userId)

    const user = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0] { _id, clerkId, wishlist }`,
      { clerkId: userId }
    )

    console.log('[v0] [USER-WISHLIST-API] ===== RAW USER OBJECT START =====')
    console.log('[v0] [USER-WISHLIST-API] typeof user:', typeof user)
    console.log('[v0] [USER-WISHLIST-API] user:', JSON.stringify(user, null, 2))
    console.log('[v0] [USER-WISHLIST-API] user keys:', Object.keys(user || {}))
    console.log('[v0] [USER-WISHLIST-API] user._id:', user?._id)
    console.log('[v0] [USER-WISHLIST-API] user.clerkId:', user?.clerkId)
    console.log('[v0] [USER-WISHLIST-API] user.wishlist:', user?.wishlist)
    console.log('[v0] [USER-WISHLIST-API] typeof user.wishlist:', typeof user?.wishlist)
    console.log('[v0] [USER-WISHLIST-API] Array.isArray(user.wishlist):', Array.isArray(user?.wishlist))
    console.log('[v0] [USER-WISHLIST-API] user.wishlist length:', (user?.wishlist as any)?.length)
    console.log('[v0] [USER-WISHLIST-API] ===== RAW USER OBJECT END =====')

    console.log('[v0] [USER-WISHLIST-API] User fetch result:', {
      found: !!user,
      userId: user?.clerkId,
      documentId: user?._id,
      wishlistField: user?.wishlist,
      wishlistType: typeof user?.wishlist,
      wishlistIsArray: Array.isArray(user?.wishlist),
      wishlistLength: user?.wishlist?.length || 0,
    })

    if (user?.wishlist) {
      console.log('[v0] [USER-WISHLIST-API] Wishlist contents:')
      if (Array.isArray(user.wishlist)) {
        user.wishlist.forEach((id: string, index: number) => {
          console.log(`  [${index}]: ${id} (type: ${typeof id}, length: ${String(id).length})`)
        })
      } else {
        console.log('[v0] [USER-WISHLIST-API] WARNING: wishlist is not an array!')
        console.log('[v0] [USER-WISHLIST-API] wishlist value:', user.wishlist)
      }
    } else {
      console.log('[v0] [USER-WISHLIST-API] WARNING: user.wishlist is null/undefined')
    }

    // If user document doesn't exist, return empty wishlist
    if (!user) {
      console.log('[v0] [USER-WISHLIST-API] User document not found, creating or returning empty')
      return NextResponse.json(
        {
          success: true,
          wishlist: [],
        },
        {
          headers: {
            'Cache-Control': 'private, no-cache, no-store, must-revalidate',
          },
        }
      )
    }

    // Return wishlist (even if undefined/null, convert to array)
    const wishlist = Array.isArray(user.wishlist) ? user.wishlist : []
    
    console.log('[v0] [USER-WISHLIST-API] Final wishlist to return:', {
      count: wishlist.length,
      items: wishlist,
    })

    return NextResponse.json(
      {
        success: true,
        wishlist: wishlist,
      },
      {
        headers: {
          'Cache-Control': 'private, no-cache, no-store, must-revalidate',
        },
      }
    )
  } catch (error) {
    console.error('[v0] [USER-WISHLIST-API] Error fetching wishlist:', error)
    console.error('[v0] [USER-WISHLIST-API] Error details:', error instanceof Error ? error.stack : String(error))
    return NextResponse.json(
      { 
        error: 'Failed to fetch wishlist', 
        details: error instanceof Error ? error.message : String(error),
        wishlist: []
      },
      { status: 500 }
    )
  }
}

// POST - Add product to wishlist
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { productId } = await request.json()

    if (!productId) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 })
    }

    console.log('[v0] Adding product to wishlist:', productId, 'for user:', userId)

    // Get user document
    const userDoc = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0]._id`,
      { clerkId: userId }
    )

    console.log('[v0] User document ID:', userDoc)

    if (!userDoc) {
      console.error('[v0] User not found')
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Check if product is already in wishlist
    const user = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0] { wishlist }`,
      { clerkId: userId }
    )

    console.log('[v0] Current user wishlist before add:', user?.wishlist)

    const wishlist = Array.isArray(user?.wishlist) ? user.wishlist : []
    if (wishlist.includes(productId)) {
      console.log('[v0] Product already in wishlist')
      return NextResponse.json(
        { error: 'Product already in wishlist' },
        { status: 400 }
      )
    }

    // Add product to wishlist
    const updatedWishlist = [...wishlist, productId]
    console.log('[v0] Updated wishlist:', updatedWishlist)

    await sanityWriteClient
      .patch(userDoc)
      .set({ wishlist: updatedWishlist })
      .commit()

    console.log('[v0] Product added to wishlist successfully')

    return NextResponse.json({
      success: true,
      message: 'Product added to wishlist',
      wishlist: updatedWishlist,
    })
  } catch (error) {
    console.error('[v0] Error adding to wishlist:', error)
    return NextResponse.json(
      { error: 'Failed to add to wishlist', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

// DELETE - Remove product from wishlist
export async function DELETE(request: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { productId } = await request.json()

    if (!productId) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 })
    }

    console.log('[v0] Removing product from wishlist:', productId, 'for user:', userId)

    // Get user document
    const userDoc = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0]._id`,
      { clerkId: userId }
    )

    if (!userDoc) {
      console.error('[v0] User not found')
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Get current wishlist
    const user = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0] { wishlist }`,
      { clerkId: userId }
    )

    console.log('[v0] Current wishlist before remove:', user?.wishlist)

    const wishlist = Array.isArray(user?.wishlist) ? user.wishlist : []
    const updatedWishlist = wishlist.filter((id: string) => id !== productId)

    console.log('[v0] Updated wishlist after remove:', updatedWishlist)

    // Update wishlist
    await sanityWriteClient
      .patch(userDoc)
      .set({ wishlist: updatedWishlist })
      .commit()

    console.log('[v0] Product removed from wishlist successfully')

    return NextResponse.json({
      success: true,
      message: 'Product removed from wishlist',
      wishlist: updatedWishlist,
    })
  } catch (error) {
    console.error('[v0] Error removing from wishlist:', error)
    return NextResponse.json(
      { error: 'Failed to remove from wishlist', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

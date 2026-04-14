import { auth, currentUser } from '@clerk/nextjs/server'
import { cms } from '@/lib/cms'
import { NextResponse, type NextRequest } from 'next/server'

// GET - Fetch user's wishlist
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()

    console.log('[v0] [WISHLIST-API] GET /api/user/wishlist called')
    console.log('[v0] [WISHLIST-API] Auth userId:', userId)

    if (!userId) {
      console.log('[v0] [WISHLIST-API] No userId from auth, returning 401')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('[v0] [WISHLIST-API] Fetching wishlist for user:', userId)

    const user = await cms.users.getByClerkId(userId)

    if (!user) {
      console.log('[v0] [WISHLIST-API] User document not found, returning empty wishlist')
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

    const wishlist = Array.isArray(user.wishlist) ? user.wishlist : []
    
    console.log('[v0] [WISHLIST-API] Final wishlist to return:', {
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
    console.error('[v0] [WISHLIST-API] Error fetching wishlist:', error)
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

    console.log('[v0] [WISHLIST-API] Adding product to wishlist:', productId, 'for user:', userId)

    // First, ensure user exists in Sanity
    let user = await cms.users.getByClerkId(userId)

    if (!user) {
      console.log('[v0] [WISHLIST-API] User not found, creating user first')
      try {
        const clerkUser = await currentUser()

        if (!clerkUser) {
          return NextResponse.json({ error: 'Failed to get current user information' }, { status: 401 })
        }

        const fullName = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') || ''
        const primaryEmail = clerkUser.emailAddresses?.[0]?.emailAddress

        if (!primaryEmail) {
          return NextResponse.json({ error: 'User has no email address' }, { status: 400 })
        }

        await cms.users.createOrUpdate({
          clerkId: userId,
          email: primaryEmail,
          firstName: clerkUser.firstName || undefined,
          lastName: clerkUser.lastName || undefined,
          fullName: fullName || undefined,
          imageUrl: clerkUser.imageUrl || undefined,
          phone: clerkUser.phoneNumbers[0]?.phoneNumber || undefined,
        })

        console.log('[v0] [WISHLIST-API] User created in Sanity')
      } catch (syncError) {
        console.error('[v0] [WISHLIST-API] Error creating user:', syncError)
        return NextResponse.json(
          { error: 'Failed to create user. Please refresh and try again.' },
          { status: 500 }
        )
      }
    }

    // Add product to wishlist
    try {
      const updatedUser = await cms.users.addToWishlist(userId, productId)
      console.log('[v0] [WISHLIST-API] Product added to wishlist successfully')

      return NextResponse.json({
        success: true,
        message: 'Product added to wishlist',
        wishlist: updatedUser?.wishlist || [productId],
      })
    } catch (wishlistError) {
      console.error('[v0] [WISHLIST-API] Error adding to wishlist:', wishlistError)
      return NextResponse.json(
        { error: 'Failed to add product to wishlist' },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('[v0] [WISHLIST-API] Error in POST:', error)
    return NextResponse.json(
      { error: 'Failed to add to wishlist', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

    const { productId } = await request.json()

    if (!productId) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 })
    }

    console.log('[v0] [WISHLIST-API] Adding product to wishlist:', productId, 'for user:', userId)

    // Get user or create if doesn't exist
    let user = await cms.users.getByClerkId(userId)

    if (!user) {
      console.log('[v0] [WISHLIST-API] User not found, attempting to sync user first')
      try {
        const clerkUser = await currentUser()

        if (!clerkUser) {
          return NextResponse.json({ error: 'Failed to get current user information' }, { status: 401 })
        }

        // Create user in Sanity
        const fullName = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') || ''
        const primaryEmail = clerkUser.emailAddresses?.[0]?.emailAddress

        if (!primaryEmail) {
          return NextResponse.json({ error: 'User has no email address' }, { status: 400 })
        }

        user = await cms.users.createOrUpdate({
          clerkId: userId,
          email: primaryEmail,
          firstName: clerkUser.firstName || undefined,
          lastName: clerkUser.lastName || undefined,
          fullName: fullName || undefined,
          imageUrl: clerkUser.imageUrl || undefined,
          phone: clerkUser.phoneNumbers[0]?.phoneNumber || undefined,
        })

        console.log('[v0] [WISHLIST-API] User created/synced in Sanity:', user._id)
      } catch (syncError) {
        console.error('[v0] [WISHLIST-API] Error syncing user:', syncError)
        return NextResponse.json(
          { error: 'User not found and could not be created. Please refresh and try again.' },
          { status: 404 }
        )
      }
    }

    // Check if product is already in wishlist
    const wishlist = Array.isArray(user?.wishlist) ? user.wishlist : []
    if (wishlist.includes(productId)) {
      console.log('[v0] [WISHLIST-API] Product already in wishlist')
      return NextResponse.json(
        { error: 'Product already in wishlist' },
        { status: 400 }
      )
    }

    // Add product to wishlist
    const updatedWishlist = [...wishlist, productId]
    console.log('[v0] [WISHLIST-API] Updated wishlist:', updatedWishlist)

    const updatedUser = await cms.users.addToWishlist(userId, productId)

    console.log('[v0] [WISHLIST-API] Product added to wishlist successfully')

    return NextResponse.json({
      success: true,
      message: 'Product added to wishlist',
      wishlist: updatedUser?.wishlist || updatedWishlist,
    })
  } catch (error) {
    console.error('[v0] [WISHLIST-API] Error adding to wishlist:', error)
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

    console.log('[v0] [WISHLIST-API] Removing product from wishlist:', productId, 'for user:', userId)

    try {
      const updatedUser = await cms.users.removeFromWishlist(userId, productId)
      console.log('[v0] [WISHLIST-API] Product removed from wishlist successfully')

      return NextResponse.json({
        success: true,
        message: 'Product removed from wishlist',
        wishlist: updatedUser?.wishlist || [],
      })
    } catch (wishlistError) {
      console.error('[v0] [WISHLIST-API] Error removing from wishlist:', wishlistError)
      return NextResponse.json(
        { error: 'Failed to remove product from wishlist' },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('[v0] [WISHLIST-API] Error in DELETE:', error)
    return NextResponse.json(
      { error: 'Failed to remove from wishlist', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

    const { productId } = await request.json()

    if (!productId) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 })
    }

    console.log('[v0] [WISHLIST-API] Removing product from wishlist:', productId, 'for user:', userId)

    // Get user
    let user = await cms.users.getByClerkId(userId)

    if (!user) {
      console.log('[v0] [WISHLIST-API] User not found')
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Remove product from wishlist
    const updatedUser = await cms.users.removeFromWishlist(userId, productId)

    console.log('[v0] [WISHLIST-API] Product removed from wishlist successfully')

    return NextResponse.json({
      success: true,
      message: 'Product removed from wishlist',
      wishlist: updatedUser?.wishlist || [],
    })
  } catch (error) {
    console.error('[v0] [WISHLIST-API] Error removing from wishlist:', error)
    return NextResponse.json(
      { error: 'Failed to remove from wishlist', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

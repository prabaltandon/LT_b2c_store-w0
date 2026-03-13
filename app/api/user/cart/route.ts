import { auth } from '@clerk/nextjs/server'
import { sanityWriteClient } from '@/lib/sanity-write'
import { NextResponse, type NextRequest } from 'next/server'
import { CartItem } from '@/contexts/cart-context'

// GET - Fetch user's saved cart
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('[v0] Fetching saved cart for user:', userId)

    const user = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0] { _id, clerkId, savedCart }`,
      { clerkId: userId }
    )

    if (!user) {
      console.log('[v0] User document not found')
      return NextResponse.json(
        {
          success: true,
          cart: [],
        },
        {
          headers: {
            'Cache-Control': 'private, no-cache, no-store, must-revalidate',
          },
        }
      )
    }

    const savedCart = Array.isArray(user.savedCart) ? user.savedCart : []
    console.log('[v0] Returning saved cart with', savedCart.length, 'items')

    return NextResponse.json(
      {
        success: true,
        cart: savedCart,
      },
      {
        headers: {
          'Cache-Control': 'private, no-cache, no-store, must-revalidate',
        },
      }
    )
  } catch (error) {
    console.error('[v0] Error fetching saved cart:', error)
    return NextResponse.json(
      { error: 'Failed to fetch saved cart', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

// POST - Save cart to Sanity
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { cart } = await request.json()

    if (!Array.isArray(cart)) {
      return NextResponse.json({ error: 'Cart must be an array' }, { status: 400 })
    }

    console.log('[v0] Saving cart with', cart.length, 'items for user:', userId)

    // Get user document
    const userDoc = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0]._id`,
      { clerkId: userId }
    )

    if (!userDoc) {
      console.error('[v0] User not found')
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Update cart
    await sanityWriteClient
      .patch(userDoc)
      .set({ 
        savedCart: cart,
        updatedAt: new Date().toISOString(),
      })
      .commit()

    console.log('[v0] Cart saved successfully')

    return NextResponse.json({
      success: true,
      message: 'Cart saved successfully',
      cartItemCount: cart.length,
    })
  } catch (error) {
    console.error('[v0] Error saving cart:', error)
    return NextResponse.json(
      { error: 'Failed to save cart', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

// DELETE - Clear saved cart
export async function DELETE(request: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('[v0] Clearing saved cart for user:', userId)

    // Get user document
    const userDoc = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0]._id`,
      { clerkId: userId }
    )

    if (!userDoc) {
      console.error('[v0] User not found')
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Clear saved cart
    await sanityWriteClient
      .patch(userDoc)
      .set({ 
        savedCart: [],
        updatedAt: new Date().toISOString(),
      })
      .commit()

    console.log('[v0] Saved cart cleared successfully')

    return NextResponse.json({
      success: true,
      message: 'Saved cart cleared successfully',
    })
  } catch (error) {
    console.error('[v0] Error clearing saved cart:', error)
    return NextResponse.json(
      { error: 'Failed to clear saved cart', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

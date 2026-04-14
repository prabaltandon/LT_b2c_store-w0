import { auth } from '@clerk/nextjs/server'
import { cms } from '@/lib/cms'
import { getCmsWriteClient } from '@/lib/cms/index'
import { NextResponse, type NextRequest } from 'next/server'
import { CartItem } from '@/contexts/cart-context'

// GET - Fetch user's saved cart
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('[v0] [CART-API] Fetching saved cart for user:', userId)

    const user = await cms.users.getByClerkId(userId)

    if (!user) {
      console.log('[v0] [CART-API] User document not found')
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
    console.log('[v0] [CART-API] Returning saved cart with', savedCart.length, 'items')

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
    console.error('[v0] [CART-API] Error fetching saved cart:', error)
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

    console.log('[v0] [CART-API] Saving cart with', cart.length, 'items for user:', userId)

    // Use deterministic document ID
    const docId = `user-${userId}`
    const client = getCmsWriteClient()

    // Patch the user document with the new cart
    const updatedUser = await client
      .patch(docId)
      .set({
        savedCart: cart,
        updatedAt: new Date().toISOString(),
      })
      .commit()

    console.log('[v0] [CART-API] Cart saved successfully')

    return NextResponse.json({
      success: true,
      message: 'Cart saved successfully',
      cartItemCount: cart.length,
    })
  } catch (error) {
    console.error('[v0] [CART-API] Error saving cart:', error)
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

    console.log('[v0] [CART-API] Clearing saved cart for user:', userId)

    // Use deterministic document ID
    const docId = `user-${userId}`
    const client = getCmsWriteClient()

    // Clear saved cart
    const updatedUser = await client
      .patch(docId)
      .set({
        savedCart: [],
        updatedAt: new Date().toISOString(),
      })
      .commit()

    console.log('[v0] [CART-API] Saved cart cleared successfully')

    return NextResponse.json({
      success: true,
      message: 'Saved cart cleared successfully',
    })
  } catch (error) {
    console.error('[v0] [CART-API] Error clearing saved cart:', error)
    return NextResponse.json(
      { error: 'Failed to clear saved cart', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

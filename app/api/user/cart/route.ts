import { auth } from '@clerk/nextjs/server'
import { cms } from '@/lib/cms'
import { NextResponse, type NextRequest } from 'next/server'

// GET - Fetch user's saved cart
export async function GET() {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await cms.users.getByClerkId(userId)

    const savedCart = Array.isArray(user?.savedCart) ? user.savedCart : []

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
    console.error('[CART-API] Error fetching saved cart:', error)
    return NextResponse.json(
      { error: 'Failed to fetch saved cart', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

// POST - Save cart to Supabase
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

    await cms.users.saveCart(userId, cart)

    return NextResponse.json({
      success: true,
      message: 'Cart saved successfully',
      cartItemCount: cart.length,
    })
  } catch (error) {
    console.error('[CART-API] Error saving cart:', error)
    return NextResponse.json(
      { error: 'Failed to save cart', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

// DELETE - Clear saved cart
export async function DELETE() {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await cms.users.clearCart(userId)

    return NextResponse.json({
      success: true,
      message: 'Saved cart cleared successfully',
    })
  } catch (error) {
    console.error('[CART-API] Error clearing saved cart:', error)
    return NextResponse.json(
      { error: 'Failed to clear saved cart', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

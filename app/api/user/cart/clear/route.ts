import { auth } from '@clerk/nextjs/server'
import { cms, getCmsWriteClient } from '@/lib/cms'
import { NextResponse } from 'next/server'

// DELETE - Clear saved cart after successful order
export async function DELETE() {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const client = getCmsWriteClient()
    const userDoc = await client.fetch<string | null>(
      `*[_type == "user" && clerkId == $clerkId][0]._id`,
      { clerkId: userId }
    )

    if (!userDoc) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    await cms.users.clearCart(userId)

    return NextResponse.json({
      success: true,
      message: 'Saved cart cleared successfully after order',
    })
  } catch (error) {
    console.error('[CART-API] Error clearing saved cart after order:', error)
    return NextResponse.json(
      { error: 'Failed to clear saved cart', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

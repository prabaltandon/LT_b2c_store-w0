import { auth } from '@clerk/nextjs/server'
import { sanityWriteClient } from '@/lib/sanity-write'
import { NextResponse, type NextRequest } from 'next/server'

// DELETE - Clear saved cart after successful order
export async function DELETE(request: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('[v0] Clearing saved cart after order for user:', userId)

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

    console.log('[v0] Saved cart cleared successfully after order')

    return NextResponse.json({
      success: true,
      message: 'Saved cart cleared successfully after order',
    })
  } catch (error) {
    console.error('[v0] Error clearing saved cart after order:', error)
    return NextResponse.json(
      { error: 'Failed to clear saved cart', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

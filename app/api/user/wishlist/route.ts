import { auth } from '@clerk/nextjs/server'
import { sanityWriteClient } from '@/lib/sanity-write'
import { NextResponse, type NextRequest } from 'next/server'

// GET - Fetch user's wishlist
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0] { wishlist }`,
      { clerkId: userId }
    )

    return NextResponse.json({
      success: true,
      wishlist: user?.wishlist || [],
    })
  } catch (error) {
    console.error('[v0] Error fetching wishlist:', error)
    return NextResponse.json(
      { error: 'Failed to fetch wishlist' },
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

    // Get user document
    const userDoc = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0]._id`,
      { clerkId: userId }
    )

    if (!userDoc) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Check if product is already in wishlist
    const user = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0] { wishlist }`,
      { clerkId: userId }
    )

    const wishlist = user?.wishlist || []
    if (wishlist.includes(productId)) {
      return NextResponse.json(
        { error: 'Product already in wishlist' },
        { status: 400 }
      )
    }

    // Add product to wishlist
    await sanityWriteClient
      .patch(userDoc)
      .set({ wishlist: [...wishlist, productId] })
      .commit()

    return NextResponse.json({
      success: true,
      message: 'Product added to wishlist',
      wishlist: [...wishlist, productId],
    })
  } catch (error) {
    console.error('[v0] Error adding to wishlist:', error)
    return NextResponse.json(
      { error: 'Failed to add to wishlist' },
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

    // Get user document
    const userDoc = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0]._id`,
      { clerkId: userId }
    )

    if (!userDoc) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Get current wishlist
    const user = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0] { wishlist }`,
      { clerkId: userId }
    )

    const wishlist = user?.wishlist || []
    const updatedWishlist = wishlist.filter((id: string) => id !== productId)

    // Update wishlist
    await sanityWriteClient
      .patch(userDoc)
      .set({ wishlist: updatedWishlist })
      .commit()

    return NextResponse.json({
      success: true,
      message: 'Product removed from wishlist',
      wishlist: updatedWishlist,
    })
  } catch (error) {
    console.error('[v0] Error removing from wishlist:', error)
    return NextResponse.json(
      { error: 'Failed to remove from wishlist' },
      { status: 500 }
    )
  }
}

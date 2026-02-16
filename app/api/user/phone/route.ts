import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { sanityWriteClient } from '@/lib/sanity-write'

// GET user phone number
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0] { phone, _id }`,
      { clerkId: userId }
    )

    return NextResponse.json({
      phone: user?.phone || '',
      userId: user?._id,
    })
  } catch (error) {
    console.error('[v0] Get phone error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch phone number' },
      { status: 500 }
    )
  }
}

// PUT update phone number
export async function PUT(request: NextRequest) {
  try {
    const { userId } = await auth()
    const { phone } = await request.json()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!phone || phone.trim() === '') {
      return NextResponse.json(
        { error: 'Phone number is required' },
        { status: 400 }
      )
    }

    // Validate phone format: should be +91 followed by 10 digits
    const phoneRegex = /^\+91\d{10}$/
    if (!phoneRegex.test(phone)) {
      return NextResponse.json(
        { error: 'Invalid phone number format. Expected +91 followed by 10 digits' },
        { status: 400 }
      )
    }

    // Get the user document ID
    const userDoc = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0]._id`,
      { clerkId: userId }
    )

    if (!userDoc) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Update phone number
    await sanityWriteClient.patch(userDoc).set({ phone }).commit()

    return NextResponse.json({
      success: true,
      phone,
    })
  } catch (error) {
    console.error('[v0] Update phone error:', error)
    return NextResponse.json(
      { error: 'Failed to update phone number' },
      { status: 500 }
    )
  }
}

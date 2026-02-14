import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { client } from '@/sanity/lib/client'

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user already exists in Sanity
    const existingUser = await client.fetch(
      `*[_type == "user" && clerkUserId == $userId][0]._id`,
      { userId }
    )

    if (existingUser) {
      return NextResponse.json({ success: true, existing: true })
    }

    // Create new user document in Sanity
    const newUser = await client.create({
      _type: 'user',
      clerkUserId: userId,
      addresses: [],
      createdAt: new Date().toISOString(),
    })

    return NextResponse.json({
      success: true,
      userId: newUser._id,
    })
  } catch (error) {
    console.error('[v0] Sync user error:', error)
    return NextResponse.json(
      { error: 'Failed to sync user' },
      { status: 500 }
    )
  }
}

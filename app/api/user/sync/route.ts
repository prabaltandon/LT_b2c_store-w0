import { NextRequest, NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { client } from '@/sanity/lib/client'

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    const user = await currentUser()

    if (!userId || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user already exists in Sanity
    const existingUser = await client.fetch(
      `*[_type == "user" && clerkId == $clerkId][0]._id`,
      { clerkId: userId }
    )

    if (existingUser) {
      // Update existing user with latest Clerk data
      await client.patch(existingUser).set({
        email: user.emailAddresses[0]?.emailAddress || '',
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        fullName: user.fullName || '',
        imageUrl: user.imageUrl || '',
        phone: user.phoneNumbers[0]?.phoneNumber || '',
        updatedAt: new Date().toISOString(),
      }).commit()

      return NextResponse.json({ success: true, existing: true })
    }

    // Create new user document in Sanity with full Clerk data
    const newUser = await client.create({
      _type: 'user',
      clerkId: userId,
      email: user.emailAddresses[0]?.emailAddress || '',
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      fullName: user.fullName || '',
      imageUrl: user.imageUrl || '',
      phone: user.phoneNumbers[0]?.phoneNumber || '',
      addresses: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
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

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
    console.log('[v0] PUT phone request for user:', userId)

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { phone } = await request.json()
    console.log('[v0] Received phone:', phone)

    if (!phone || phone.trim() === '') {
      return NextResponse.json(
        { error: 'Phone number is required' },
        { status: 400 }
      )
    }

    // Validate phone format: should be +91 followed by 10 digits
    const phoneRegex = /^\+91\d{10}$/
    if (!phoneRegex.test(phone)) {
      console.error('[v0] Invalid phone format:', phone)
      return NextResponse.json(
        { error: 'Invalid phone number format. Expected +91 followed by 10 digits' },
        { status: 400 }
      )
    }

    // Get the user document ID
    let userDoc = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0]._id`,
      { clerkId: userId }
    )

    console.log('[v0] User document ID:', userDoc)

    // If user doesn't exist, create them first
    if (!userDoc) {
      console.log('[v0] PUT phone - User not found, attempting to sync user first')
      try {
        const { createOrUpdateUser } = await import('@/lib/sanity-write')
        const { currentUser } = await import('@clerk/nextjs/server')
        
        const clerkUser = await currentUser()
        console.log('[v0] PUT phone - Current user from Clerk:', clerkUser?.id)
        
        if (!clerkUser) {
          return NextResponse.json({ error: 'Failed to get current user information' }, { status: 401 })
        }

        // Create user in Sanity
        const createdUser = await createOrUpdateUser({
          clerkId: userId,
          email: clerkUser.emailAddresses[0]?.emailAddress || '',
          firstName: clerkUser.firstName || '',
          lastName: clerkUser.lastName || '',
          fullName: clerkUser.fullName || '',
          imageUrl: clerkUser.imageUrl || '',
          phone: phone || '',
        })

        console.log('[v0] PUT phone - User created/synced in Sanity:', createdUser._id)
        userDoc = createdUser._id
      } catch (syncError) {
        console.error('[v0] PUT phone - Error syncing user:', syncError)
        return NextResponse.json(
          { error: 'User not found and could not be created. Please refresh and try again.' },
          { status: 404 }
        )
      }
    }

    if (!userDoc) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Update phone number
    console.log('[v0] Updating phone in Sanity...')
    const result = await sanityWriteClient.patch(userDoc).set({ phone }).commit()
    console.log('[v0] Phone updated in Sanity:', result)

    return NextResponse.json({
      success: true,
      phone,
    })
  } catch (error) {
    console.error('[v0] Update phone error:', error)
    return NextResponse.json(
      { error: 'Failed to update phone number', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

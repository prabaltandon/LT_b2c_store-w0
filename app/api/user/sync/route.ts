import { NextRequest, NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { createOrUpdateUser } from '@/lib/sanity-write'

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    const user = await currentUser()

    console.log('[v0] Sync endpoint - userId:', userId)
    console.log('[v0] Sync endpoint - user:', user?.emailAddresses[0]?.emailAddress)

    if (!userId || !user) {
      console.error('[v0] Sync endpoint - missing userId or user')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Use the createOrUpdateUser function from sanity-write which has proper permissions
    console.log('[v0] Sync endpoint - calling createOrUpdateUser')
    const result = await createOrUpdateUser({
      clerkId: userId,
      email: user.emailAddresses[0]?.emailAddress || '',
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      fullName: user.fullName || '',
      imageUrl: user.imageUrl || '',
      phone: user.phoneNumbers[0]?.phoneNumber || '',
    })

    console.log('[v0] Sync endpoint - result:', result)

    return NextResponse.json({
      success: true,
      userId: result._id,
      existing: result._id ? true : false,
    })
  } catch (error) {
    console.error('[v0] Sync user error:', error)
    return NextResponse.json(
      { error: 'Failed to sync user', details: String(error) },
      { status: 500 }
    )
  }
}

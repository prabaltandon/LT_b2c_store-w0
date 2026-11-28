import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { cms } from '@/lib/cms'

// GET user profile data from CMS
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()
    const { searchParams } = new URL(request.url)
    const requestedClerkId = searchParams.get('clerkId')

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (requestedClerkId && requestedClerkId !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Fetch authenticated user from CMS
    const user = await cms.users.getByClerkId(userId)

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    console.log('[v0] [PROFILE-API] User fetched:', {
      id: user._id,
      email: user.email,
      phone: user.phone,
      addressCount: user.addresses?.length || 0,
    })

    return NextResponse.json({
      _id: user._id,
      clerkId: user.clerkId,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: user.fullName,
      imageUrl: user.imageUrl,
      phone: user.phone,
      addresses: user.addresses,
    })
  } catch (error) {
    console.error('[v0] [PROFILE-API] Get profile error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch profile' },
      { status: 500 }
    )
  }
}

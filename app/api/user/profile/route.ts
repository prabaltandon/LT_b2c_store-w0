import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { cms } from '@/lib/cms'

// GET user profile data from CMS
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()
    const { searchParams } = new URL(request.url)
    const clerkId = searchParams.get('clerkId')

    if (!userId && !clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userClerkId = clerkId || userId

    console.log('[v0] [PROFILE-API] Fetching profile for clerkId:', userClerkId)

    // Fetch user from CMS
    const user = await cms.users.getByClerkId(userClerkId)

    if (!user) {
      console.log('[v0] [PROFILE-API] User not found:', userClerkId)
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

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { sanityWriteClient } from '@/lib/sanity-write'

// GET user profile data
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()
    const { searchParams } = new URL(request.url)
    const clerkId = searchParams.get('clerkId')

    if (!userId && !clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userClerkId = clerkId || userId

    // Fetch user from Sanity
    const user = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0] { 
        _id, 
        clerkId, 
        email, 
        firstName, 
        lastName, 
        fullName, 
        imageUrl, 
        phone, 
        addresses 
      }`,
      { clerkId: userClerkId }
    )

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json(user)
  } catch (error) {
    console.error('[v0] Get profile error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch profile' },
      { status: 500 }
    )
  }
}

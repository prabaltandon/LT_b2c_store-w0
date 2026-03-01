import { auth } from '@clerk/nextjs/server'
import { NextResponse, type NextRequest } from 'next/server'
import { clerkClient } from '@clerk/nextjs/server'

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch user sessions from Clerk backend
    const sessions = await clerkClient.users.getUserOAuthAccessToken(userId, 'oauth_google')
      .catch(() => null)

    // Get all sessions for the user through the User object
    const user = await clerkClient.users.getUser(userId)

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Return user's session info
    return NextResponse.json({
      success: true,
      sessions: user.lastActiveAt ? [{
        id: userId,
        userId: userId,
        deviceName: 'Current Session',
        lastActiveAt: user.lastActiveAt,
        status: 'active',
      }] : [],
    })
  } catch (error) {
    console.error('[v0] Error fetching sessions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch sessions' },
      { status: 500 }
    )
  }
}

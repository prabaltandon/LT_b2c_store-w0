import { auth } from '@clerk/nextjs/server'
import { clerkClient } from '@clerk/nextjs/server'
import { NextResponse, type NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('[v0] Fetching sessions for userId:', userId)

    // Use Clerk's backend SDK to get user sessions
    const user = await clerkClient.users.getUser(userId)
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Get all sessions for the user using the backend SDK
    const sessions = await clerkClient.sessions.getSessionList({
      userId: userId,
    })

    console.log('[v0] Sessions retrieved:', sessions)

    // Map sessions to our format
    const activeSessions = (Array.isArray(sessions) ? sessions : [])
      .map((session: any) => ({
        id: session.id,
        userId: session.userId,
        deviceName: `Active Session`,
        lastActiveAt: session.lastActiveAt || new Date(),
        status: session.status || 'active',
        ipAddress: session.ipAddress,
        userAgent: session.userAgent,
      }))

    return NextResponse.json({
      success: true,
      sessions: activeSessions,
    })
  } catch (error) {
    console.error('[v0] Error fetching sessions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch sessions', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

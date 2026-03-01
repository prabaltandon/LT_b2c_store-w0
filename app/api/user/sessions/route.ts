import { auth } from '@clerk/nextjs/server'
import { NextResponse, type NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch sessions from Clerk Backend API
    const clerkApiUrl = 'https://api.clerk.com/v1'
    const clerkSecretKey = process.env.CLERK_SECRET_KEY

    if (!clerkSecretKey) {
      throw new Error('CLERK_SECRET_KEY is not set')
    }

    // Fetch all sessions for the user
    const response = await fetch(`${clerkApiUrl}/users/${userId}/sessions`, {
      headers: {
        'Authorization': `Bearer ${clerkSecretKey}`,
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      console.error('[v0] Clerk API error:', response.status, response.statusText)
      throw new Error(`Failed to fetch sessions from Clerk: ${response.statusText}`)
    }

    const sessionsData = await response.json()
    console.log('[v0] Fetched sessions from Clerk:', sessionsData)

    // Filter active sessions
    const activeSessions = (Array.isArray(sessionsData) ? sessionsData : [])
      .filter((session: any) => session.status === 'active')
      .map((session: any) => ({
        id: session.id,
        userId: session.user_id,
        deviceName: session.client_id || 'Active Session',
        lastActiveAt: session.last_active_at || new Date(),
        status: session.status,
        ipAddress: session.ip_address,
        userAgent: session.user_agent,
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

import { auth } from '@clerk/nextjs/server'
import { NextResponse, type NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { userId, sessionId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('[v0] Fetching sessions for userId:', userId, 'sessionId:', sessionId)

    // Get the current session info from the request headers
    const userAgent = request.headers.get('user-agent') || 'Unknown Device'
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'Unknown IP'
    
    // Return the current active session
    // In a production app, you would fetch all sessions from a database or Clerk's API
    // For now, we'll return the current active session
    const currentSession = {
      id: sessionId || 'current-session',
      userId: userId,
      deviceName: 'Current Session',
      lastActiveAt: new Date(),
      status: 'active',
      ipAddress: ip,
      userAgent: userAgent,
    }

    console.log('[v0] Current session:', currentSession)

    return NextResponse.json({
      success: true,
      sessions: [currentSession],
    })
  } catch (error) {
    console.error('[v0] Error fetching sessions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch sessions', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

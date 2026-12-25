import { auth } from '@clerk/nextjs/server'
import { cms } from '@/lib/cms'
import { NextResponse } from 'next/server'
import { isDevelopment } from '@/lib/environment'

export async function GET() {
  try {
    if (!isDevelopment()) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await cms.users.getByClerkId(userId)

    return NextResponse.json({
      userId,
      found: !!user,
      wishlist: user?.wishlist || [],
    })
  } catch (error) {
    console.error('[DEBUG-WISHLIST] Error:', error)
    return NextResponse.json(
      {
        error: 'Debug query failed',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}

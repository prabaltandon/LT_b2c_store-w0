import { NextRequest, NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { cms } from '@/lib/cms'

/**
 * POST /api/user/sync
 * 
 * Endpoint to immediately sync the current authenticated user to Sanity CMS
 * Called immediately after sign-in/sign-up to ensure user is created in Sanity
 * without waiting for the next page load
 * 
 * Response:
 * - 200: User synced successfully
 * - 401: Not authenticated
 * - 500: Error syncing user
 */
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()

    console.log('[v0] [USER-SYNC-API] POST /api/user/sync called')
    console.log('[v0] [USER-SYNC-API] Auth userId:', userId)

    if (!userId) {
      console.log('[v0] [USER-SYNC-API] No userId from auth, returning 401')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get current user from Clerk
    const clerkUser = await currentUser()

    if (!clerkUser) {
      console.error('[v0] [USER-SYNC-API] Failed to get current user from Clerk')
      return NextResponse.json(
        { error: 'Failed to get current user information' },
        { status: 401 }
      )
    }

    console.log('[v0] [USER-SYNC-API] Syncing user to Sanity immediately after auth')

    // Extract primary email
    const primaryEmail = clerkUser.emailAddresses?.find((e) => e.id === clerkUser.primaryEmailAddressId)?.emailAddress
    const primaryPhone = clerkUser.phoneNumbers?.find((p) => p.id === clerkUser.primaryPhoneNumberId)?.phoneNumber

    if (!primaryEmail) {
      console.warn('[v0] [USER-SYNC-API] User has no primary email, cannot sync')
      return NextResponse.json(
        { error: 'User has no email address' },
        { status: 400 }
      )
    }

    const fullName = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') || clerkUser.username || ''

    console.log('[v0] [USER-SYNC-API] Creating/updating user in Sanity with:', {
      clerkId: userId,
      email: primaryEmail,
      firstName: clerkUser.firstName,
      lastName: clerkUser.lastName,
      fullName,
      imageUrl: clerkUser.imageUrl,
      phone: primaryPhone,
    })

    // Create or update user in Sanity using CMS service
    const result = await cms.users.createOrUpdate({
      clerkId: userId,
      email: primaryEmail,
      firstName: clerkUser.firstName || undefined,
      lastName: clerkUser.lastName || undefined,
      fullName: fullName || undefined,
      imageUrl: clerkUser.imageUrl || undefined,
      phone: primaryPhone || undefined,
    })

    console.log('[v0] [USER-SYNC-API] User synced successfully:', result._id)

    return NextResponse.json({
      success: true,
      message: 'User synced successfully',
      userId: result._id,
      clerkId: userId,
    })
  } catch (error) {
    console.error('[v0] [USER-SYNC-API] Error syncing user:', error)
    return NextResponse.json(
      {
        error: 'Failed to sync user',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}

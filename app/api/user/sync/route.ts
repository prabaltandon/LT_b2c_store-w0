import { NextRequest, NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { cms } from '@/lib/cms'
import { createDeduplicator } from '@/lib/deduplicator'

/**
 * Shared deduplicator instance for user sync operations
 * Prevents concurrent sync requests for the same user
 */
const userSyncDedup = createDeduplicator<{
  success: boolean
  message: string
  userId: string
  clerkId: string
}>('userSync')

/**
 * POST /api/user/sync
 * 
 * Endpoint to immediately sync the current authenticated user to Sanity CMS
 * Called immediately after sign-in/sign-up to ensure user is created in Sanity
 * without waiting for the next page load
 * 
 * Race condition prevention:
 * - Deduplicates concurrent requests for the same user via RequestDeduplicator
 * - Only one sync happens per clerkId at a time
 * - Other requests wait for and return the same result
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

    // Use shared deduplicator to prevent concurrent sync requests for same user
    const result = await userSyncDedup.deduplicate(userId, () => performUserSync(userId))
    return NextResponse.json(result)
  } catch (error) {
    console.error('[v0] [USER-SYNC-API] Error in sync endpoint:', error)
    return NextResponse.json(
      {
        error: 'Failed to sync user',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}

/**
 * Performs the actual user sync operation
 * This is called only once per clerkId even if multiple requests arrive simultaneously
 */
async function performUserSync(userId: string) {
  const clerkUser = await currentUser()

  if (!clerkUser) {
    console.error('[v0] [USER-SYNC-API] Failed to get current user from Clerk')
    throw new Error('Failed to get current user information')
  }

  console.log('[v0] [USER-SYNC-API] Performing user sync for clerkId:', userId)

  // Extract primary email
  const primaryEmail = clerkUser.emailAddresses?.find((e) => e.id === clerkUser.primaryEmailAddressId)?.emailAddress
  const primaryPhone = clerkUser.phoneNumbers?.find((p) => p.id === clerkUser.primaryPhoneNumberId)?.phoneNumber

  if (!primaryEmail) {
    console.warn('[v0] [USER-SYNC-API] User has no primary email, cannot sync')
    throw new Error('User has no email address')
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

  return {
    success: true,
    message: 'User synced successfully',
    userId: result._id,
    clerkId: userId,
  }
}

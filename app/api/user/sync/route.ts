import { NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { cms } from '@/lib/cms'
import { createDeduplicator } from '@/lib/deduplicator'

const userSyncDedup = createDeduplicator<{
  success: boolean
  message: string
  userId: string
  clerkId: string
}>('userSync')

function formatErrorDetails(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }
  if (error && typeof error === 'object') {
    const errObj = error as { message?: string; details?: string; hint?: string; code?: string }
    const parts = [errObj.code, errObj.message, errObj.details, errObj.hint].filter(Boolean)
    if (parts.length > 0) return parts.join(' - ')
    try {
      return JSON.stringify(error)
    } catch {
      return String(error)
    }
  }
  return String(error)
}

/**
 * POST /api/user/sync
 * Syncs the current authenticated Clerk user to the Supabase `users` table.
 */
export async function POST() {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const result = await userSyncDedup.deduplicate(userId, () => performUserSync(userId))
    return NextResponse.json(result)
  } catch (error) {
    const details = formatErrorDetails(error)
    console.error('[USER-SYNC-API] Error in sync endpoint:', details, error)
    return NextResponse.json(
      {
        error: 'Failed to sync user',
        details,
      },
      { status: 500 }
    )
  }
}

async function performUserSync(userId: string) {
  const clerkUser = await currentUser()

  if (!clerkUser) {
    throw new Error('Failed to get current user information from Clerk')
  }

  const primaryEmail =
    clerkUser.emailAddresses?.find((e) => e.id === clerkUser.primaryEmailAddressId)?.emailAddress ||
    clerkUser.emailAddresses?.[0]?.emailAddress ||
    ''

  const primaryPhone =
    clerkUser.phoneNumbers?.find((p) => p.id === clerkUser.primaryPhoneNumberId)?.phoneNumber ||
    clerkUser.phoneNumbers?.[0]?.phoneNumber

  const resolvedEmail = primaryEmail || (primaryPhone ? `${userId}@phone.clerk.local` : '')
  if (!resolvedEmail) {
    throw new Error('User has no email address or phone number in Clerk')
  }

  const fullName =
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') ||
    clerkUser.username ||
    undefined

  const result = await cms.users.createOrUpdate({
    clerkId: userId,
    email: resolvedEmail,
    firstName: clerkUser.firstName || undefined,
    lastName: clerkUser.lastName || undefined,
    fullName,
    imageUrl: clerkUser.imageUrl || undefined,
    phone: primaryPhone || undefined,
  })

  return {
    success: true,
    message: 'User synced successfully',
    userId: result._id,
    clerkId: userId,
  }
}

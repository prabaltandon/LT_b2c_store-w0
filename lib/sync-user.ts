import { auth, currentUser } from "@clerk/nextjs/server"
import { cms } from "@/lib/cms"

// Cache to track which users have been synced in this server instance
// Key: clerkId, Value: timestamp
const syncedUsers = new Map<string, number>()
const SYNC_CACHE_TTL = 5 * 60 * 1000 // 5 minutes - only sync once per 5 minutes per user

/**
 * Syncs the current authenticated user with CMS (Sanity)
 * Only syncs if user hasn't been synced recently to prevent duplicate creation
 * This ensures that every authenticated user has a document in CMS
 * Called automatically on each request - safe to call multiple times
 */
export async function syncUserWithSanity() {
  try {
    const { userId } = await auth()

    if (!userId) {
      return null
    }

    // Check if user was recently synced to prevent race conditions
    const lastSyncTime = syncedUsers.get(userId)
    const now = Date.now()
    
    if (lastSyncTime && now - lastSyncTime < SYNC_CACHE_TTL) {
      return null
    }

    const user = await currentUser()

    if (!user) {
      return null
    }

    // Extract primary email
    const primaryEmail = user.emailAddresses?.find((e) => e.id === user.primaryEmailAddressId)?.emailAddress
    const primaryPhone = user.phoneNumbers?.find((p) => p.id === user.primaryPhoneNumberId)?.phoneNumber

    if (!primaryEmail) {
      return null
    }

    const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.username || ""

    const result = await cms.users.createOrUpdate({
      clerkId: userId,
      email: primaryEmail,
      firstName: user.firstName || undefined,
      lastName: user.lastName || undefined,
      fullName: fullName || undefined,
      imageUrl: user.imageUrl || undefined,
      phone: primaryPhone || undefined,
    })

    // Mark user as synced
    syncedUsers.set(userId, now)

    return result
  } catch (error) {
    console.error("[v0] [SYNC] Error syncing user with CMS:", error)
    return null
  }
}

/**
 * Force sync a user immediately (bypass cache)
 * Use this when you need to sync immediately, e.g., after profile updates
 */
export async function forceSyncUserWithSanity() {
  try {
    const { userId } = await auth()
    if (userId) {
      // Clear the cache for this user to force immediate sync
      syncedUsers.delete(userId)
      return await syncUserWithSanity()
    }
  } catch (error) {
    console.error("[v0] [SYNC] Error force syncing user:", error)
    return null
  }
}

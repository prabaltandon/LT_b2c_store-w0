import { auth, currentUser } from "@clerk/nextjs/server"
import { createOrUpdateUser } from "@/lib/sanity-write"

// Cache to track which users have been synced in this server instance
// Key: clerkId, Value: timestamp
const syncedUsers = new Map<string, number>()
const SYNC_CACHE_TTL = 5 * 60 * 1000 // 5 minutes - only sync once per 5 minutes per user

/**
 * Syncs the current authenticated user with Sanity CMS
 * Only syncs if user hasn't been synced recently to prevent duplicate creation
 * This ensures that every authenticated user has a document in Sanity
 * Called automatically on each request - safe to call multiple times
 */
export async function syncUserWithSanity() {
  try {
    const { userId } = await auth()

    if (!userId) {
      console.log("[v0] [SYNC] No userId found, skipping sync")
      return null
    }

    // Check if user was recently synced to prevent race conditions
    const lastSyncTime = syncedUsers.get(userId)
    const now = Date.now()
    
    if (lastSyncTime && now - lastSyncTime < SYNC_CACHE_TTL) {
      console.log("[v0] [SYNC] User recently synced, skipping (", Math.round((now - lastSyncTime) / 1000), "s ago )")
      return null
    }

    const user = await currentUser()

    if (!user) {
      console.log("[v0] [SYNC] No current user found, skipping sync")
      return null
    }

    console.log("[v0] [SYNC] Syncing user to Sanity - clerkId:", userId)

    // Extract primary email
    const primaryEmail = user.emailAddresses?.find((e) => e.id === user.primaryEmailAddressId)?.emailAddress
    const primaryPhone = user.phoneNumbers?.find((p) => p.id === user.primaryPhoneNumberId)?.phoneNumber

    if (!primaryEmail) {
      console.warn("[v0] [SYNC] User has no primary email, cannot sync")
      return null
    }

    const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.username || ""

    console.log("[v0] [SYNC] Creating/updating user in Sanity with:", {
      clerkId: userId,
      email: primaryEmail,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName,
      imageUrl: user.imageUrl,
      phone: primaryPhone,
    })

    const result = await createOrUpdateUser({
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

    console.log("[v0] [SYNC] User synced successfully:", result._id)
    return result
  } catch (error) {
    console.error("[v0] [SYNC] Error syncing user with Sanity:", error)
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
      console.log("[v0] [SYNC] Forcing user sync by clearing cache")
      return await syncUserWithSanity()
    }
  } catch (error) {
    console.error("[v0] [SYNC] Error force syncing user:", error)
    return null
  }
}

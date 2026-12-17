import { auth, currentUser } from "@clerk/nextjs/server"
import { cms } from "@/lib/cms"

const syncedUsers = new Map<string, number>()
const SYNC_CACHE_TTL = 5 * 60 * 1000

/**
 * Syncs the current authenticated Clerk user into Supabase `users`.
 */
export async function syncUserWithDatabase() {
  try {
    const { userId } = await auth()

    if (!userId) {
      return null
    }

    const lastSyncTime = syncedUsers.get(userId)
    const now = Date.now()

    if (lastSyncTime && now - lastSyncTime < SYNC_CACHE_TTL) {
      return null
    }

    const user = await currentUser()

    if (!user) {
      return null
    }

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

    syncedUsers.set(userId, now)

    return result
  } catch (error) {
    console.error("[SYNC] Error syncing user with Supabase:", error)
    return null
  }
}

export async function forceSyncUserWithDatabase() {
  try {
    const { userId } = await auth()
    if (userId) {
      syncedUsers.delete(userId)
      return await syncUserWithDatabase()
    }
  } catch (error) {
    console.error("[SYNC] Error force syncing user:", error)
    return null
  }
}

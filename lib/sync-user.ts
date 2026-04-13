import { auth, currentUser } from "@clerk/nextjs/server"
import { createOrUpdateUser } from "@/lib/sanity-write"

/**
 * Syncs the current authenticated user with Sanity CMS
 * This ensures that every authenticated user has a document in Sanity
 * Called automatically on each request to ensure sync
 */
export async function syncUserWithSanity() {
  try {
    const { userId } = await auth()

    if (!userId) {
      console.log("[v0] No userId found, skipping sync")
      return null
    }

    const user = await currentUser()

    if (!user) {
      console.log("[v0] No current user found, skipping sync")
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

    console.log("[v0] [SYNC] User synced successfully:", result._id)
    return result
  } catch (error) {
    console.error("[v0] [SYNC] Error syncing user with Sanity:", error)
    return null
  }
}

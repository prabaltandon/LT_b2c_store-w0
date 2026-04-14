import { Suspense } from "react"
import { auth, currentUser } from "@clerk/nextjs/server"
import { cms } from "@/lib/cms"

/**
 * Syncs the current authenticated user with CMS
 * Only executed within a Suspense boundary to allow static page generation
 * This component handles the async auth() call that requires dynamic rendering
 */
async function UserSyncComponent() {
  try {
    const { userId } = await auth()

    if (!userId) {
      console.log("[v0] [SYNC] No userId found, skipping sync")
      return null
    }

    const user = await currentUser()

    if (!user) {
      console.log("[v0] [SYNC] No current user found, skipping sync")
      return null
    }

    console.log("[v0] [SYNC] Syncing user via CMS service - clerkId:", userId)

    // Extract primary email
    const primaryEmail = user.emailAddresses?.find((e) => e.id === user.primaryEmailAddressId)?.emailAddress
    const primaryPhone = user.phoneNumbers?.find((p) => p.id === user.primaryPhoneNumberId)?.phoneNumber

    if (!primaryEmail) {
      console.warn("[v0] [SYNC] User has no primary email, cannot sync")
      return null
    }

    const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.username || ""

    console.log("[v0] [SYNC] Creating/updating user in CMS with:", {
      clerkId: userId,
      email: primaryEmail,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName,
      imageUrl: user.imageUrl,
      phone: primaryPhone,
    })

    const result = await cms.users.createOrUpdate({
      clerkId: userId,
      email: primaryEmail,
      firstName: user.firstName || undefined,
      lastName: user.lastName || undefined,
      fullName: fullName || undefined,
      imageUrl: user.imageUrl || undefined,
      phone: primaryPhone || undefined,
    })

    console.log("[v0] [SYNC] User synced successfully:", result._id)
    return null
  } catch (error) {
    console.error("[v0] [SYNC] Error syncing user:", error)
    return null
  }
}

/**
 * Suspense wrapper for user sync
 * Isolates the dynamic auth() call so the rest of the layout can be static
 */
export function UserSyncBoundary() {
  return (
    <Suspense fallback={null}>
      <UserSyncComponent />
    </Suspense>
  )
}

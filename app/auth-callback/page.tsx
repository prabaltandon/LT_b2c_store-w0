import { auth, currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { cms } from '@/lib/cms'

/**
 * Post sign-in / sign-up callback route.
 * Guarantees the authenticated Clerk user is created/updated in Supabase
 * before redirecting to the storefront.
 */
export default async function AuthCallbackPage() {
  const { userId } = await auth()

  if (!userId) {
    redirect('/sign-in')
  }

  const clerkUser = await currentUser()
  if (clerkUser) {
    const primaryEmail =
      clerkUser.emailAddresses?.find((e) => e.id === clerkUser.primaryEmailAddressId)?.emailAddress ||
      clerkUser.emailAddresses?.[0]?.emailAddress ||
      ''
    const primaryPhone =
      clerkUser.phoneNumbers?.find((p) => p.id === clerkUser.primaryPhoneNumberId)?.phoneNumber ||
      clerkUser.phoneNumbers?.[0]?.phoneNumber
    const resolvedEmail = primaryEmail || (primaryPhone ? `${userId}@phone.clerk.local` : '')

    if (resolvedEmail) {
      const fullName =
        [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') ||
        clerkUser.username ||
        undefined

      try {
        await cms.users.createOrUpdate({
          clerkId: userId,
          email: resolvedEmail,
          firstName: clerkUser.firstName || undefined,
          lastName: clerkUser.lastName || undefined,
          fullName,
          imageUrl: clerkUser.imageUrl || undefined,
          phone: primaryPhone || undefined,
        })
      } catch (error) {
        console.error('[AUTH-CALLBACK] Failed to sync user to Supabase:', error)
      }
    }
  }

  redirect('/')
}

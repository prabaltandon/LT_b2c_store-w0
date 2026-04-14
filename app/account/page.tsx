// Force this route to be dynamic since it requires user authentication
export const dynamic = 'force-dynamic'

import { currentUser } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { cms } from "@/lib/cms"
import Link from "next/link"
import { User, Package, Heart, MapPin, Settings } from "lucide-react"

export default async function AccountPage() {
  const user = await currentUser()

  if (!user) {
    redirect("/sign-in")
  }

  console.log('[v0] [ACCOUNT-PAGE] Fetching user from CMS, userId:', user.id)
  
  const sanityUser = await cms.users.getByClerkId(user.id)
  
  console.log('[v0] [ACCOUNT-PAGE] User fetched from CMS:', {
    found: !!sanityUser,
    documentId: sanityUser?._id,
    addressesCount: sanityUser?.addresses?.length || 0,
  })

  return (
    <main className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-2xl font-bold mb-8">My Account</h1>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Profile Summary */}
          <div className="md:col-span-1">
            <div className="bg-secondary/30 rounded-lg p-6 text-center">
              {user.imageUrl ? (
                <img
                  src={user.imageUrl || "/placeholder.svg"}
                  alt={user.fullName || "Profile"}
                  className="w-20 h-20 rounded-full mx-auto mb-4 object-cover"
                />
              ) : (
                <div className="w-20 h-20 rounded-full mx-auto mb-4 bg-primary/10 flex items-center justify-center">
                  <User className="w-10 h-10 text-primary" />
                </div>
              )}
              <h2 className="font-semibold">{user.fullName || "Welcome"}</h2>
              <p className="text-sm text-muted-foreground">{user.emailAddresses[0]?.emailAddress}</p>
            </div>
          </div>

          {/* Account Menu */}
          <div className="md:col-span-2 space-y-4">
            <Link
              href="/orders"
              className="flex items-center gap-4 p-4 border rounded-lg hover:bg-secondary/30 transition-colors"
              data-testid="orders-link"
            >
              <Package className="w-5 h-5" />
              <div>
                <h3 className="font-medium">Orders</h3>
                <p className="text-sm text-muted-foreground">View your order history</p>
              </div>
            </Link>

            <Link
              href="/wishlist"
              className="flex items-center gap-4 p-4 border rounded-lg hover:bg-secondary/30 transition-colors"
            >
              <Heart className="w-5 h-5" />
              <div>
                <h3 className="font-medium">Wishlist</h3>
                <p className="text-sm text-muted-foreground">Items you've saved for later</p>
              </div>
            </Link>

            <Link
              href="/account/addresses"
              className="flex items-center gap-4 p-4 border rounded-lg hover:bg-secondary/30 transition-colors"
            >
              <MapPin className="w-5 h-5" />
              <div>
                <h3 className="font-medium">Addresses</h3>
                <p className="text-sm text-muted-foreground">{sanityUser?.addresses?.length || 0} saved addresses</p>
              </div>
            </Link>

            <Link
              href="/account/settings"
              className="flex items-center gap-4 p-4 border rounded-lg hover:bg-secondary/30 transition-colors"
              data-testid="settings-link"
            >
              <Settings className="w-5 h-5" />
              <div>
                <h3 className="font-medium">Account Settings</h3>
                <p className="text-sm text-muted-foreground">Manage your profile and preferences</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}

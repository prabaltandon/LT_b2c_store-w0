// Force this route to be dynamic since it requires user authentication
export const dynamic = 'force-dynamic'

import { currentUser } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { WishlistClient } from "./wishlist-client"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default async function WishlistPage() {
  const user = await currentUser()

  if (!user) {
    redirect("/sign-in")
  }

  return (
    <main className="min-h-screen bg-background pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <Link href="/account" className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Account
        </Link>

        <h1 className="text-3xl font-bold mb-2">My Wishlist</h1>
        <p className="text-muted-foreground mb-8">Items you've saved for later</p>

        {/* Wishlist Content */}
        <WishlistClient />
      </div>
    </main>
  )
}

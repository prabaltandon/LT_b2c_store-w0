"use client"

import { User } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import dynamic from "next/dynamic"

// Dynamically import Clerk components to prevent server-side loading
const ClerkUserButton = dynamic(() => import("@clerk/nextjs").then((mod) => mod.UserButton), {
  ssr: false,
  loading: () => (
    <button className="p-2 hover:bg-secondary rounded-full transition-colors" disabled>
      <User className="w-5 h-5" />
    </button>
  ),
})

export function UserButton() {
  const [mounted, setMounted] = useState(false)
  const [isV0Preview, setIsV0Preview] = useState(false)

  useEffect(() => {
    setMounted(true)
    // Check if running in v0 preview environment
    if (typeof window !== "undefined") {
      const isPreview =
        window.location.hostname.includes("vusercontent.net") ||
        window.location.hostname.includes("v0.dev") ||
        window.location.hostname.includes("localhost")
      setIsV0Preview(isPreview)
    }
  }, [])

  if (!mounted) {
    return null
  }

  // In v0 preview, show a simple fallback link instead of Clerk button
  if (isV0Preview) {
    return (
      <Link href="/sign-in" className="p-2 hover:bg-secondary rounded-full transition-colors" aria-label="Sign in">
        <User className="w-5 h-5" />
      </Link>
    )
  }

  // Use Clerk's built-in UserButton with ManageAccount modal
  // The UserButton automatically shows:
  // - Sign In button when user is not authenticated
  // - ManageAccount modal when user is authenticated
  return (
    <ClerkUserButton
      appearance={{
        elements: {
          avatarBox: "w-8 h-8",
          userButtonTrigger: "p-1 hover:bg-secondary rounded-full transition-colors",
          userButtonBox: "flex justify-center",
        },
      }}
      afterSignOutUrl="/"
    />
  )
}

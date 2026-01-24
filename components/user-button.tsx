"use client"

import { User } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import dynamic from "next/dynamic"

const ClerkUserButton = dynamic(
  () => import("@clerk/nextjs").then((mod) => mod.UserButton),
  {
    ssr: false,
  },
)

function UserButtonFallback() {
  return (
    <Link href="/sign-in" className="p-2 hover:bg-secondary rounded-full transition-colors" aria-label="Sign in">
      <User className="w-5 h-5" />
    </Link>
  )
}

export function UserButton() {
  const [mounted, setMounted] = useState(false)
  const [hasClerkProvider, setHasClerkProvider] = useState(false)

  useEffect(() => {
    setMounted(true)
    // Check if ClerkProvider context is available by trying to access the Clerk hook
    try {
      // If NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is set and we're not in v0 preview, Clerk should be enabled
      const isClerkEnabled = !!(
        typeof window !== "undefined" &&
        process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
        !window.location.hostname.includes("vusercontent.net") &&
        !window.location.hostname.includes("v0.dev")
      )
      setHasClerkProvider(isClerkEnabled)
    } catch {
      setHasClerkProvider(false)
    }
  }, [])

  if (!mounted || !hasClerkProvider) {
    return <UserButtonFallback />
  }

  return (
    <ClerkUserButton
      afterSignOutUrl="/"
      appearance={{
        elements: {
          avatarBox: "w-8 h-8",
          userButtonTrigger: "p-1 hover:bg-secondary rounded-full transition-colors",
        },
      }}
    />
  )
}

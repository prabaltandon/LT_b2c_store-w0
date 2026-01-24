"use client"

import { UserButton as ClerkUserButtonComponent } from "@clerk/nextjs"
import { User } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

export function UserButton() {
  const [mounted, setMounted] = useState(false)
  const [showFallback, setShowFallback] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null
  }

  // If there's an error loading Clerk (e.g., in preview environments), show fallback
  if (showFallback) {
    return (
      <Link href="/sign-in" className="p-2 hover:bg-secondary rounded-full transition-colors" aria-label="Sign in">
        <User className="w-5 h-5" />
      </Link>
    )
  }

  try {
    return (
      <ClerkUserButtonComponent
        afterSignOutUrl="/"
        appearance={{
          elements: {
            avatarBox: "w-8 h-8",
            userButtonTrigger: "p-1 hover:bg-secondary rounded-full transition-colors",
          },
        }}
      />
    )
  } catch (error) {
    console.log("[v0] Clerk UserButton error:", error)
    setShowFallback(true)
    return (
      <Link href="/sign-in" className="p-2 hover:bg-secondary rounded-full transition-colors" aria-label="Sign in">
        <User className="w-5 h-5" />
      </Link>
    )
  }
}

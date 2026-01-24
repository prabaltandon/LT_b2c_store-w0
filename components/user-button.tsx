"use client"

import { UserButton as ClerkUserButton } from "@clerk/nextjs"
import { User } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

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

  // In v0 preview, show a simple fallback link instead of Clerk UserButton
  if (isV0Preview) {
    return (
      <Link href="/sign-in" className="p-2 hover:bg-secondary rounded-full transition-colors" aria-label="Sign in">
        <User className="w-5 h-5" />
      </Link>
    )
  }

  return (
    <ClerkUserButton
      fallbackRedirectUrl="/"
      appearance={{
        elements: {
          avatarBox: "w-8 h-8",
          userButtonTrigger: "p-1 hover:bg-secondary rounded-full transition-colors",
        },
      }}
    />
  )
}

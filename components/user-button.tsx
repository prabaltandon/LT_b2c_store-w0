"use client"

import { User } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

export function UserButton() {
  const [mounted, setMounted] = useState(false)
  const [isV0Preview, setIsV0Preview] = useState(false)
  const [ClerkComponent, setClerkComponent] = useState<any>(null)

  useEffect(() => {
    // Check if running in v0 preview environment FIRST
    if (typeof window !== "undefined") {
      const isPreview =
        window.location.hostname.includes("vusercontent.net") ||
        window.location.hostname.includes("v0.dev") ||
        window.location.hostname.includes("localhost")
      setIsV0Preview(isPreview)

      // Only load Clerk component if NOT in v0 preview
      if (!isPreview) {
        import("@clerk/nextjs").then((mod) => {
          setClerkComponent(() => mod.UserButton)
        })
      }
    }
    setMounted(true)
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

  // If Clerk component hasn't loaded yet, show loading state
  if (!ClerkComponent) {
    return (
      <button className="p-2 hover:bg-secondary rounded-full transition-colors" disabled>
        <User className="w-5 h-5" />
      </button>
    )
  }

  // Render Clerk's UserButton once loaded
  return (
    <ClerkComponent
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

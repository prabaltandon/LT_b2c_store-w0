"use client"

import { User } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { AccountModal } from "./account-modal"

export function UserButton() {
  const [mounted, setMounted] = useState(false)
  const [isV0Preview, setIsV0Preview] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    setMounted(true)
    // Check if running in v0 preview environment
    if (typeof window !== "undefined") {
      const isPreview =
        window.location.hostname.includes("vusercontent.net") ||
        window.location.hostname.includes("v0.dev") ||
        window.location.hostname.includes("localhost")
      setIsV0Preview(isPreview)

      // Only load Clerk user if not in v0 preview
      if (!isPreview) {
        import("@clerk/nextjs").then(({ useUser: clerkUseUser }) => {
          // This is a workaround - we'll use a dynamic approach instead
          setIsLoaded(true)
        })
      } else {
        setIsLoaded(true)
      }
    }
  }, [])

  if (!mounted) {
    return null
  }

  // In v0 preview, show a simple fallback link instead of modal
  if (isV0Preview) {
    return (
      <Link href="/sign-in" className="p-2 hover:bg-secondary rounded-full transition-colors" aria-label="Sign in">
        <User className="w-5 h-5" />
      </Link>
    )
  }

  // Show account modal on button click
  return (
    <>
      <button
        onClick={() => setModalOpen(true)}
        className="p-2 hover:bg-secondary rounded-full transition-colors"
        aria-label="Account"
      >
        {isLoaded && user ? (
          // Show user avatar if available
          user.profileImageUrl ? (
            <img
              src={user.profileImageUrl || "/placeholder.svg"}
              alt={user.firstName || "User"}
              className="w-5 h-5 rounded-full"
            />
          ) : (
            <User className="w-5 h-5" />
          )
        ) : (
          <User className="w-5 h-5" />
        )}
      </button>

      <AccountModal isOpen={modalOpen} onClose={() => setModalOpen(false)} isAuthenticated={!!user} />
    </>
  )
}

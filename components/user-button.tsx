"use client"

import { User } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

const isClerkEnabled =
  typeof window !== "undefined"
    ? !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
    : !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY

export function UserButton() {
  const [mounted, setMounted] = useState(false)
  const [ClerkUserButton, setClerkUserButton] = useState<any>(null)

  useEffect(() => {
    setMounted(true)
    if (isClerkEnabled) {
      try {
        const { UserButton: CUB } = require("@clerk/nextjs")
        setClerkUserButton(() => CUB)
      } catch (e) {
        console.error("Clerk not available:", e)
      }
    }
  }, [])

  // Avoid rendering during SSR to prevent context errors
  if (!mounted) {
    return (
      <Link href="/sign-in" className="p-2 hover:bg-secondary rounded-full transition-colors" aria-label="Sign in">
        <User className="w-5 h-5" />
      </Link>
    )
  }

  if (!isClerkEnabled || !ClerkUserButton) {
    return (
      <Link href="/sign-in" className="p-2 hover:bg-secondary rounded-full transition-colors" aria-label="Sign in">
        <User className="w-5 h-5" />
      </Link>
    )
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

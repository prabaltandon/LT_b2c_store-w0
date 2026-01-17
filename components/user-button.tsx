"use client"

import { User } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import dynamic from "next/dynamic"

const ClerkUserButton = dynamic(
  () => {
    console.log("[v0] UserButton: Attempting to load Clerk UserButton component")
    return import("@clerk/nextjs")
      .then((mod) => {
        console.log("[v0] UserButton: Clerk module loaded successfully")
        return mod.UserButton
      })
      .catch((err) => {
        console.error("[v0] UserButton: Failed to load Clerk UserButton:", err.message)
        throw err
      })
  },
  {
    ssr: false,
    loading: () => {
      console.log("[v0] UserButton: Loading - showing fallback")
      return <UserButtonFallback />
    },
  },
)

function UserButtonFallback() {
  console.log("[v0] UserButton: Rendering fallback link")
  return (
    <Link href="/sign-in" className="p-2 hover:bg-secondary rounded-full transition-colors" aria-label="Sign in">
      <User className="w-5 h-5" />
    </Link>
  )
}

export function UserButton() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    console.log("[v0] UserButton: Component mounted, setting mounted state to true")
    setMounted(true)
  }, [])

  console.log("[v0] UserButton: Rendering - mounted:", mounted)

  if (!mounted) {
    console.log("[v0] UserButton: Not yet mounted, returning fallback")
    return <UserButtonFallback />
  }

  console.log("[v0] UserButton: Mounted and rendering Clerk UserButton component")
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

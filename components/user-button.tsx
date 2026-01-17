"use client"

import { User } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import dynamic from "next/dynamic"

const ClerkUserButton = dynamic(
  () => {
    console.log("[v0] UserButton: Loading Clerk UserButton component")
    return import("@clerk/nextjs").then((mod) => {
      console.log("[v0] UserButton: Clerk UserButton loaded successfully")
      return mod.UserButton
    })
  },
  {
    ssr: false,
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
    console.log("[v0] UserButton: Component mounted")
    setMounted(true)
  }, [])

  console.log("[v0] UserButton: Rendering - mounted:", mounted)

  if (!mounted) {
    console.log("[v0] UserButton: Not mounted, showing fallback")
    return <UserButtonFallback />
  }

  console.log("[v0] UserButton: Mounted, rendering Clerk UserButton")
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

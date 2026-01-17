"use client"

import { User } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import dynamic from "next/dynamic"

const isClerkEnabled =
  typeof window !== "undefined"
    ? !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
    : !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY

const ClerkUserButton = dynamic(() => import("@clerk/nextjs").then((mod) => mod.UserButton), {
  ssr: false,
  loading: () => <UserButtonFallback />,
})

function UserButtonFallback() {
  return (
    <Link href="/sign-in" className="p-2 hover:bg-secondary rounded-full transition-colors" aria-label="Sign in">
      <User className="w-5 h-5" />
    </Link>
  )
}

export function UserButton() {
  const [showClerk] = useState(isClerkEnabled)

  if (!showClerk) {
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

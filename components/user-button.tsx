"use client"

import { User } from "lucide-react"
import Link from "next/link"

let SignInButton: any = null
let SignedIn: any = null
let SignedOut: any = null
let ClerkUserButton: any = null

const isClerkEnabled =
  typeof window !== "undefined"
    ? !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
    : !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY

if (isClerkEnabled) {
  try {
    const clerk = require("@clerk/nextjs")
    SignInButton = clerk.SignInButton
    SignedIn = clerk.SignedIn
    SignedOut = clerk.SignedOut
    ClerkUserButton = clerk.UserButton
  } catch (e) {
    // Clerk not available
  }
}

export function UserButton() {
  if (!isClerkEnabled || !SignInButton) {
    return (
      <Link href="/sign-in" className="p-2 hover:bg-secondary rounded-full transition-colors" aria-label="Sign in">
        <User className="w-5 h-5" />
      </Link>
    )
  }

  return (
    <>
      <SignedOut>
        <SignInButton mode="modal">
          <button className="p-2 hover:bg-secondary rounded-full transition-colors" aria-label="Sign in">
            <User className="w-5 h-5" />
          </button>
        </SignInButton>
      </SignedOut>
      <SignedIn>
        <ClerkUserButton
          afterSignOutUrl="/"
          appearance={{
            elements: {
              avatarBox: "w-8 h-8",
              userButtonTrigger: "p-1 hover:bg-secondary rounded-full transition-colors",
            },
          }}
        />
      </SignedIn>
    </>
  )
}

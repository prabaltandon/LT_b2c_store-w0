"use client"

import { UserButton as ClerkUserButton, SignInButton, useAuth } from "@clerk/nextjs"
import { User } from "lucide-react"

// Check if Clerk is properly configured via environment variables
const isClerkConfigured = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY

export function UserButton() {
  const { isSignedIn } = useAuth()

  // If Clerk is not configured, don't render anything
  if (!isClerkConfigured) {
    return null
  }

  return isSignedIn ? (
    <ClerkUserButton
      afterSignOutUrl="/"
      appearance={{
        elements: {
          avatarBox: "w-8 h-8",
          userButtonTrigger: "p-1 hover:bg-secondary rounded-full transition-colors",
          userButtonBox: "flex justify-center",
        },
      }}
    />
  ) : (
    <SignInButton mode="modal">
      <button
        className="p-2 hover:bg-secondary rounded-full transition-colors"
        aria-label="Sign in"
        data-testid="user-button"
      >
        <User className="w-5 h-5" />
      </button>
    </SignInButton>
  )
}

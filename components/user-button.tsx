"use client"

import { UserButton as ClerkUserButton, SignInButton } from "@clerk/nextjs"
import { SignedIn, SignedOut } from "@clerk/react"
import { User } from "lucide-react"

// Check if Clerk is properly configured via environment variables
const isClerkConfigured = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY

export function UserButton() {
  // If Clerk is not configured, don't render anything
  if (!isClerkConfigured) {
    return null
  }

  return (
    <>
      {/* When user is signed in, show Clerk's UserButton with ManageAccount modal */}
      <SignedIn>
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
      </SignedIn>

      {/* When user is signed out, show sign in button */}
      <SignedOut>
        <SignInButton mode="modal">
          <button
            className="p-2 hover:bg-secondary rounded-full transition-colors"
            aria-label="Sign in"
          >
            <User className="w-5 h-5" />
          </button>
        </SignInButton>
      </SignedOut>
    </>
  )
}

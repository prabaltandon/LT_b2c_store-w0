"use client"

import { SignInButton, SignedIn, SignedOut, UserButton as ClerkUserButton } from "@clerk/nextjs"
import { User } from "lucide-react"

export function UserButton() {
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

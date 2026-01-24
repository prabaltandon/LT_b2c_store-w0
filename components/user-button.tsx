"use client"

import { UserButton as ClerkUserButton } from "@clerk/nextjs"
import { User } from "lucide-react"
import Link from "next/link"

export function UserButton() {
  return (
    <>
      <ClerkUserButton
        afterSignOutUrl="/"
        appearance={{
          elements: {
            avatarBox: "w-8 h-8",
            userButtonTrigger: "p-1 hover:bg-secondary rounded-full transition-colors",
          },
        }}
      />
    </>
  )
}

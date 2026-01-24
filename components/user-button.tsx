"use client"

import { UserButton as ClerkUserButtonComponent } from "@clerk/nextjs"

export function UserButton() {
  return (
    <ClerkUserButtonComponent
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

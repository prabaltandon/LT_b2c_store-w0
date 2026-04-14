"use client"

import { SignIn } from "@clerk/nextjs"
import { useEffect } from "react"
import { useAuth } from "@clerk/nextjs"

export default function SignInPage() {
  const { userId } = useAuth()

  // Trigger sync immediately after sign-in
  useEffect(() => {
    if (userId) {
      console.log("[v0] Sign-in detected, triggering immediate user sync")
      // Trigger sync API endpoint
      fetch("/api/user/sync", {
        method: "POST",
      }).catch((error) => console.error("[v0] Error triggering sync:", error))
    }
  }, [userId])

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <SignIn
          fallbackRedirectUrl="/"
          signUpUrl="/sign-up"
        />
      </div>
    </div>
  )
}

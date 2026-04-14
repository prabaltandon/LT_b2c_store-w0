"use client"

import { SignUp } from "@clerk/nextjs"
import { useEffect } from "react"
import { useAuth } from "@clerk/nextjs"

export default function SignUpPage() {
  const { userId } = useAuth()

  // Trigger sync immediately after sign-up
  useEffect(() => {
    if (userId) {
      console.log("[v0] Sign-up detected, triggering immediate user sync")
      // Trigger sync API endpoint
      fetch("/api/user/sync", {
        method: "POST",
      }).catch((error) => console.error("[v0] Error triggering sync:", error))
    }
  }, [userId])

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <SignUp
          fallbackRedirectUrl="/"
          signInUrl="/sign-in"
        />
      </div>
    </div>
  )
}

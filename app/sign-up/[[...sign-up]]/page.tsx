"use client"

import { SignUp } from "@clerk/nextjs"

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <SignUp
          fallbackRedirectUrl="/auth-callback"
          signInFallbackRedirectUrl="/auth-callback"
          signInUrl="/sign-in"
        />
      </div>
    </div>
  )
}

"use client"

import { SignIn } from "@clerk/nextjs"

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <SignIn
          fallbackRedirectUrl="/auth-callback"
          signUpFallbackRedirectUrl="/auth-callback"
          signUpUrl="/sign-up"
        />
      </div>
    </div>
  )
}

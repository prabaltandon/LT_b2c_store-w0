"use client"

import { SignUp } from "@clerk/nextjs"
import { useRouter } from "next/navigation"

export default function SignUpPage() {
  const router = useRouter()

  return (
    <main className="min-h-screen pt-24 pb-16 flex items-center justify-center">
      <div className="relative w-full max-w-md">
        <button
          onClick={() => router.back()}
          className="absolute -top-12 right-0 text-muted-foreground hover:text-foreground transition-colors z-50"
          aria-label="Close"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <SignUp
          routing="path"
          path="/sign-up"
          signInUrl="/sign-in"
          afterSignUpUrl="/"
          appearance={{
            elements: {
              rootBox: "mx-auto",
              card: "shadow-lg border border-border",
              formButtonPrimary: "bg-primary hover:bg-primary/90",
            },
          }}
        />
      </div>
    </main>
  )
}

import type React from "react"
import { Analytics } from "@vercel/analytics/next"
import { ClerkProvider } from "@clerk/nextjs"
import "../globals.css"

const clerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
const clerkSecretKey = process.env.CLERK_SECRET_KEY

export default function ComingSoonLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <ClerkProvider
      publishableKey={clerkPublishableKey}
      secretKey={clerkSecretKey}
    >
      <html lang="en" className="scroll-smooth">
        <body className="font-sans antialiased overflow-x-hidden">
          {children}
          <Analytics />
        </body>
      </html>
    </ClerkProvider>
  )
}

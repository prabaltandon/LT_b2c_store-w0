import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { ClerkProvider } from "@clerk/nextjs"
import { Navbar } from "@/components/navbar"
import { ClientFooter } from "@/components/client-footer"
import { CartRestoration } from "@/components/cart-restoration"
import { PoliciesProvider } from "@/contexts/policies-context"
import { CartProvider } from "@/contexts/cart-context"
import { getBrandSettings, getPolicies } from "@/lib/sanity-queries"
import { syncUserWithSanity } from "@/lib/sync-user"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

// Environment variable check for Clerk
const clerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY

// Validate Clerk keys are set
if (!clerkPublishableKey) {
  console.warn("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is not set")
}

export const metadata: Metadata = {
  title: "Lagorithreads - Sustainable Fashion",
  description:
    "Discover Lagorithreads: Premium sustainable fashion designed with minimalist aesthetics and ethical craftsmanship. Shop timeless essentials for men and women.",
  generator: "v0.app",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
}

async function LayoutContent({ children }: Readonly<{ children: React.ReactNode }>) {
  // Sync the current user with Sanity on every page load
  // This ensures that logged-in users are always synced between Clerk and Sanity
  await syncUserWithSanity()

  const brandSettings = await getBrandSettings()
  const brandLogoUrl = brandSettings?.brandLogo?.asset?.url
  
  // Fetch policies on the server - once for the entire app
  const policies = await getPolicies()

  return (
    <html lang="en" className="scroll-smooth">
      <body className={`font-sans antialiased overflow-x-hidden`}>
        <CartProvider>
          <CartRestoration />
          <PoliciesProvider policies={policies}>
            <Navbar brandLogoUrl={brandLogoUrl} />
            {children}
            <ClientFooter policies={policies} />
          </PoliciesProvider>
        </CartProvider>
        <Analytics />
      </body>
    </html>
  )
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <ClerkProvider publishableKey={clerkPublishableKey}>
      <LayoutContent>{children}</LayoutContent>
    </ClerkProvider>
  )
}

import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { ClerkProvider } from "@clerk/nextjs"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { redirect } from "next/navigation"
import { getBrandSettings } from "@/lib/sanity-queries"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

// Environment variable check for Clerk
const clerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
const clerkSecretKey = process.env.CLERK_SECRET_KEY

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
  const brandSettings = await getBrandSettings()
  const brandLogoUrl = brandSettings?.brandLogo?.asset?.url
  const isComingSoon = brandSettings?.downtime?.isEnabled

  console.log("[v0] Layout - Brand settings fetched, isComingSoon:", isComingSoon)

  // Redirect to coming-soon if enabled (this will only trigger on initial render of non-coming-soon pages)
  if (isComingSoon) {
    console.log("[v0] Layout - Redirecting to /coming-soon")
    redirect("/coming-soon")
  }

  return (
    <html lang="en" className="scroll-smooth">
      <body className={`font-sans antialiased overflow-x-hidden`}>
        <Navbar brandLogoUrl={brandLogoUrl} />
        {children}
        <Footer />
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
    <ClerkProvider
      publishableKey={clerkPublishableKey}
      secretKey={clerkSecretKey}
    >
      <LayoutContent>{children}</LayoutContent>
    </ClerkProvider>
  )
}

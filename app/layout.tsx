import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { ClerkProvider } from "@clerk/nextjs"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { getBrandSettings } from "@/lib/sanity-queries"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

// Environment Detection and Configuration Logging
const vercelUrl = process.env.VERCEL_URL || ""
const nodeEnv = process.env.NODE_ENV || ""
const vercelEnv = process.env.VERCEL_ENV || ""

const isProduction = vercelEnv === "production" && !vercelUrl.includes("dev.")
const isDevelopment = vercelEnv === "preview" || vercelUrl.includes("dev.") || nodeEnv === "development"
const isV0Preview = vercelUrl.includes("vusercontent.net") || vercelUrl.includes("v0.dev")

console.log("[v0] ===== ENVIRONMENT CONFIGURATION =====")
console.log("[v0] Current Environment:")
console.log("[v0]   VERCEL_ENV:", vercelEnv)
console.log("[v0]   NODE_ENV:", nodeEnv)
console.log("[v0]   VERCEL_URL:", vercelUrl)
console.log("[v0] Environment Detection:")
console.log("[v0]   isProduction:", isProduction)
console.log("[v0]   isDevelopment:", isDevelopment)
console.log("[v0]   isV0Preview:", isV0Preview)
console.log("[v0] Clerk Configuration:")
console.log("[v0]   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY:", process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? "SET" : "NOT SET")
console.log("[v0]   CLERK_SECRET_KEY:", process.env.CLERK_SECRET_KEY ? "SET" : "NOT SET")
console.log("[v0]   CLERK_WEBHOOK_SECRET:", process.env.CLERK_WEBHOOK_SECRET ? "SET" : "NOT SET")
console.log("[v0] Sanity Configuration:")
console.log("[v0]   NEXT_PUBLIC_SANITY_PROJECT_ID:", process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ? "SET" : "NOT SET")
console.log("[v0]   NEXT_PUBLIC_SANITY_DATASET:", process.env.NEXT_PUBLIC_SANITY_DATASET || "NOT SET")
console.log("[v0]   SANITY_API_READ_TOKEN:", process.env.SANITY_API_READ_TOKEN ? "SET" : "NOT SET")
console.log("[v0]   SANITY_API_WRITE_TOKEN:", process.env.SANITY_API_WRITE_TOKEN ? "SET" : "NOT SET")
console.log("[v0] ===== END ENVIRONMENT CONFIGURATION =====")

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
      publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
      secretKey={process.env.CLERK_SECRET_KEY}
      skipNetworkRequest={!!isV0Preview}
      dangerousAllowInsecureRequestUrl={!!isV0Preview}
      noCache={true}
    >
      <LayoutContent>{children}</LayoutContent>
    </ClerkProvider>
  )
}

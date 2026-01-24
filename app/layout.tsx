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

// Check if running in v0 preview environment by looking at the host header
const isV0PreviewEnvironment =
  process.env.VERCEL_URL?.includes("vusercontent.net") ||
  process.env.VERCEL_URL?.includes("v0.dev") ||
  process.env.VERCEL_ENV === "preview"

console.log(
  "[v0] NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY:",
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.substring(0, 10) + "...",
)
console.log("[v0] CLERK_SECRET_KEY:", process.env.CLERK_SECRET_KEY ? "SET" : "NOT SET")
console.log("[v0] isV0PreviewEnvironment:", isV0PreviewEnvironment)

// Only enable Clerk if keys are properly set AND not in v0 preview
const isClerkEnabled =
  !isV0PreviewEnvironment &&
  !!(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
    process.env.CLERK_SECRET_KEY &&
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY.startsWith("pk_")
  )

console.log("[v0] isClerkEnabled:", isClerkEnabled)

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
  console.log("[v0] RootLayout - isClerkEnabled:", isClerkEnabled)

  if (isClerkEnabled) {
    return (
      <ClerkProvider>
        <LayoutContent>{children}</LayoutContent>
      </ClerkProvider>
    )
  }

  return <LayoutContent>{children}</LayoutContent>
}

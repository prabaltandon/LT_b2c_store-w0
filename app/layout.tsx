import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { ClerkProvider } from "@clerk/nextjs"
import { Navbar } from "@/components/navbar"
import { ClientFooter } from "@/components/client-footer"
import { CartRestoration } from "@/components/cart-restoration"
import { UserSyncBoundary } from "@/components/user-sync-boundary"
import { PoliciesProvider } from "@/contexts/policies-context"
import { CartProvider } from "@/contexts/cart-context"
import { getBrandSettings, getPolicies, resolveBrandSettings } from "@/lib/db-queries"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

// Environment variable check for Clerk
const clerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY

// Validate Clerk keys are set
if (!clerkPublishableKey) {
  console.warn("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is not set")
}

function inferIconMimeType(url: string): string | undefined {
  const path = url.split("?")[0].toLowerCase()
  if (path.endsWith(".svg")) return "image/svg+xml"
  if (path.endsWith(".png")) return "image/png"
  if (path.endsWith(".webp")) return "image/webp"
  if (path.endsWith(".gif")) return "image/gif"
  if (path.endsWith(".ico")) return "image/x-icon"
  return undefined
}

const FALLBACK_ICONS: Metadata["icons"] = {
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
  shortcut: ["/icon-light-32x32.png"],
  apple: "/apple-icon.png",
}

export async function generateMetadata(): Promise<Metadata> {
  const brandSettings = await getBrandSettings()
  const brand = resolveBrandSettings(brandSettings)
  const title = `${brand.brand_name} - Sustainable Fashion`
  const description =
    `Discover ${brand.brand_name}: Premium sustainable fashion designed with minimalist aesthetics and ethical craftsmanship. Shop timeless essentials for men and women.`
  const iconType = brand.brand_logo_url ? inferIconMimeType(brand.brand_logo_url) : undefined
  const icons: Metadata["icons"] = brand.brand_logo_url
    ? {
        icon: [{ url: brand.brand_logo_url, ...(iconType ? { type: iconType } : {}) }],
        shortcut: [brand.brand_logo_url],
        apple: [{ url: brand.brand_logo_url }],
      }
    : FALLBACK_ICONS

  return {
    title: {
      default: title,
      template: `%s | ${brand.brand_name}`,
    },
    description,
    openGraph: {
      title,
      description,
      siteName: brand.brand_name,
    },
    icons,
  }
}

async function LayoutContent({ children }: Readonly<{ children: React.ReactNode }>) {
  // Fetch brand settings and policies in parallel for the layout
  const [brandSettings, policies] = await Promise.all([
    getBrandSettings(),
    getPolicies(),
  ])
  const brand = resolveBrandSettings(brandSettings)

  return (
    <html lang="en" className="scroll-smooth">
      <body className={`font-sans antialiased overflow-x-hidden`}>
        <CartProvider>
          {/* User sync isolated in Suspense boundary to allow static page generation */}
          <UserSyncBoundary />
          <CartRestoration />
          <PoliciesProvider policies={policies}>
            <Navbar brandLogoUrl={brand.brand_logo_url} brandName={brand.brand_name} />
            {children}
            <ClientFooter policies={policies} brandName={brand.brand_name} />
          </PoliciesProvider>
        </CartProvider>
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
      signInFallbackRedirectUrl="/auth-callback"
      signUpFallbackRedirectUrl="/auth-callback"
    >
      <LayoutContent>{children}</LayoutContent>
    </ClerkProvider>
  )
}

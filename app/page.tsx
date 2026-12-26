import type { Metadata } from "next"
import ClientHomePage from "./client-page"
import { getBrandSettings, getHeroSlides, resolveBrandSettings } from "@/lib/db-queries"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const brandSettings = await getBrandSettings()
  const brand = resolveBrandSettings(brandSettings)

  return {
    title: `${brand.brand_name} - Sustainable Fashion for Men, Women & Kids`,
    description: `Shop premium sustainable fashion at ${brand.brand_name}. Discover timeless essentials for men, women, and kids crafted with ethical materials and minimalist design.`,
    keywords:
      "sustainable fashion, eco-friendly clothing, organic cotton, minimalist design, men's fashion, women's fashion, kids clothing",
  }
}

export default async function HomePage() {
  const [heroSlides, brandSettings] = await Promise.all([
    getHeroSlides(),
    getBrandSettings(),
  ])
  return <ClientHomePage heroSlides={heroSlides} brandSettings={brandSettings} />
}

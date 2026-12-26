import type { Metadata } from "next"
import ClientHomePage from "./client-page"
import { getHeroSlides } from "@/lib/db-queries"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Lagorithreads - Sustainable Fashion for Men, Women & Kids",
  description:
    "Shop premium sustainable fashion at Lagorithreads. Discover timeless essentials for men, women, and kids crafted with ethical materials and minimalist design. Free shipping on orders over $100.",
  keywords:
    "sustainable fashion, eco-friendly clothing, organic cotton, minimalist design, men's fashion, women's fashion, kids clothing",
}

export default async function HomePage() {
  const heroSlides = await getHeroSlides()
  return <ClientHomePage heroSlides={heroSlides} />
}

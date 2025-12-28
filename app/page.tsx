import type { Metadata } from "next"
import ClientHomePage from "./(client)/page"

export const metadata: Metadata = {
  title: "Lagorithreads - Sustainable Fashion for Men, Women & Kids",
  description:
    "Shop premium sustainable fashion at Lagorithreads. Discover timeless essentials for men, women, and kids crafted with ethical materials and minimalist design. Free shipping on orders over $100.",
  keywords:
    "sustainable fashion, eco-friendly clothing, organic cotton, minimalist design, men's fashion, women's fashion, kids clothing",
}

export default function HomePage() {
  return <ClientHomePage />
}

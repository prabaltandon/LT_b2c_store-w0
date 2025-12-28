import type { Metadata } from "next"
import KidsClientPage from "./kids-client"

export const metadata: Metadata = {
  title: "Kids' Sustainable Fashion | Safe & Comfortable Clothing | Lagorithreads",
  description:
    "Discover Lagorithreads' kids' collection with safe, sustainable clothing designed for active children. Shop organic cotton basics, playful designs, and eco-friendly kids' fashion.",
  keywords:
    "kids sustainable fashion, organic kids clothing, safe children's clothes, eco-friendly kids wear, sustainable children's apparel",
}

export default function KidsPage() {
  return <KidsClientPage />
}

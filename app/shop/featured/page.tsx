import type { Metadata } from "next"
import { getFeaturedProducts } from "@/lib/db-queries"
import FeaturedProductsPage from "./featured-client"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Featured Products - Lagorithreads",
  description: "Explore our handpicked featured products collection of sustainable fashion essentials.",
}

export default async function FeaturedPage() {
  const products = await getFeaturedProducts()

  return <FeaturedProductsPage products={products} />
}

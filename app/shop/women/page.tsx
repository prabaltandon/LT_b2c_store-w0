import { ProductCategoryClient } from "@/components/product-category-client"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Women's Sustainable Fashion Collection | Lagorithreads",
  description:
    "Explore Lagorithreads' women's collection with timeless sustainable pieces. Shop organic cotton dresses, linen pants, wool sweaters, and eco-friendly accessories for the modern woman.",
  keywords:
    "women's sustainable fashion, eco-friendly dresses, organic cotton tops, minimalist women's clothing, sustainable workwear for women",
}

export default function WomenPage() {
  return (
    <div className="min-h-screen bg-background">
      <ProductCategoryClient category="women" title="All Products" breadcrumbLabel="Women" />
    </div>
  )
}

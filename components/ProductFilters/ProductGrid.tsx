"use client"

import { ProductCard } from "@/components/product-card"
import { Button } from "@/components/ui/button"
import type { SanityProduct } from "@/lib/sanity-queries"

interface ProductGridProps {
  products: SanityProduct[]
  gender?: "men" | "women" | "kids" | "new" | "featured"
}

export function ProductGrid({ products, gender = "kids" }: ProductGridProps) {
  // Debug: Check for missing _id values
  const productsWithIds = products.filter((p) => {
    if (!p._id) {
      console.warn("[v0] Product missing _id:", p)
      return false
    }
    return true
  })

  const uniqueIds = new Set<string>()
  const validProducts = productsWithIds.filter((p) => {
    if (uniqueIds.has(p._id)) {
      console.warn("[v0] Duplicate product _id found:", p._id)
      return false
    }
    uniqueIds.add(p._id)
    return true
  })

  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 md:gap-x-6 gap-y-10 md:gap-y-12">
        {validProducts.length > 0 ? (
          validProducts.map((product) => {
            // Use product's own gender if available, otherwise fall back to a valid route gender
            const fallbackGender = gender === "men" || gender === "women" || gender === "kids" ? gender : "women"
            const productGender = (product.gender || fallbackGender) as "men" | "women" | "kids"
            return <ProductCard key={product._id} product={product} gender={productGender} />
          })
        ) : (
          <div className="col-span-full text-center py-12">
            <p className="text-muted-foreground">No products available yet.</p>
          </div>
        )}
      </div>

      {/* Load More */}
      {validProducts.length > 0 && (
        <div className="mt-12 md:mt-16 text-center">
          <Button variant="outline" size="lg" className="rounded-full px-8 bg-transparent">
            Load More Products
          </Button>
        </div>
      )}
    </div>
  )
}

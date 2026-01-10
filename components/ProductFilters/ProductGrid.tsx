"use client"

import { ProductCard } from "@/components/product-card"
import { Button } from "@/components/ui/button"
import type { SanityProduct } from "@/lib/sanity-queries"

interface ProductGridProps {
  products: SanityProduct[]
  gender: "men" | "women" | "kids"
}

export function ProductGrid({ products, gender }: ProductGridProps) {
  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 md:gap-x-6 gap-y-10 md:gap-y-12">
        {products.length > 0 ? (
          products.map((product) => (
            <ProductCard
              key={product._id}
              name={product.name}
              price={`₹${product.price}`}
              category={product.category}
              sanityImage={product.image}
              fallbackImage={product.fallbackImage}
              slug={product.slug}
              gender={gender}
              product={product}
            />
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <p className="text-muted-foreground">No products available yet.</p>
          </div>
        )}
      </div>

      {/* Load More */}
      {products.length > 0 && (
        <div className="mt-12 md:mt-16 text-center">
          <Button variant="outline" size="lg" className="rounded-full px-8 bg-transparent">
            Load More Products
          </Button>
        </div>
      )}
    </div>
  )
}

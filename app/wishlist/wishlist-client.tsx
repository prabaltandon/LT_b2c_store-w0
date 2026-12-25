'use client'

import { useEffect, useState } from 'react'
import { ProductGrid } from '@/components/ProductFilters/ProductGrid'
import type { Product } from '@/lib/db-queries'

export function WishlistClient() {
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchWishlistProducts()
  }, [])

  const fetchWishlistProducts = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const wishlistResponse = await fetch('/api/user/wishlist', {
        method: 'GET',
      })

      if (!wishlistResponse.ok) {
        const errorData = await wishlistResponse.json().catch(() => ({}))
        console.error('[WISHLIST] Wishlist API error:', wishlistResponse.status, errorData)
        throw new Error(`Failed to fetch wishlist: ${wishlistResponse.status}`)
      }

      const wishlistData = await wishlistResponse.json()
      const { wishlist } = wishlistData

      if (!Array.isArray(wishlist) || wishlist.length === 0) {
        setProducts([])
        setIsLoading(false)
        return
      }

      const encodedIds = encodeURIComponent(wishlist.join(','))
      const productsResponse = await fetch(`/api/products/wishlist?ids=${encodedIds}`, {
        method: 'GET',
      })

      if (!productsResponse.ok) {
        const errorData = await productsResponse.json().catch(() => ({}))
        console.error('[WISHLIST] Products API error:', productsResponse.status, errorData)
        throw new Error(`Failed to fetch products: ${productsResponse.status}`)
      }

      const productsData = await productsResponse.json()
      const finalProducts: Product[] = productsData.products || []
      setProducts(finalProducts)
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err)
      console.error('[WISHLIST] Error:', errorMsg, err)
      setError(errorMsg)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 md:gap-x-6 gap-y-10 md:gap-y-12">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="space-y-4">
                <div className="aspect-square bg-secondary rounded-lg" />
                <div className="h-4 bg-secondary rounded w-3/4" />
                <div className="h-4 bg-secondary rounded w-1/2" />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-8 bg-destructive/10 border border-destructive/30 rounded-lg">
        <p className="text-destructive">Failed to load wishlist: {error}</p>
        <p className="text-xs text-muted-foreground mt-2">Check console logs for more details</p>
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg text-muted-foreground mb-6">Your wishlist is empty</p>
        <a href="/" className="inline-block px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
          Start Shopping
        </a>
      </div>
    )
  }

  return <ProductGrid products={products} />
}

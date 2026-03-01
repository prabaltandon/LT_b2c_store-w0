'use client'

import { useEffect, useState } from 'react'
import { client } from '@/sanity/lib/client'
import { ProductGrid } from '@/components/ProductFilters/ProductGrid'
import type { SanityProduct } from '@/lib/sanity-queries'

export function WishlistClient() {
  const [products, setProducts] = useState<SanityProduct[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchWishlistProducts()
  }, [])

  const fetchWishlistProducts = async () => {
    try {
      setIsLoading(true)
      setError(null)

      // Fetch user's wishlist (array of product IDs)
      const wishlistResponse = await fetch('/api/user/wishlist', {
        method: 'GET',
      })

      if (!wishlistResponse.ok) {
        console.error('[v0] Wishlist API response not OK:', wishlistResponse.status)
        throw new Error('Failed to fetch wishlist')
      }

      const wishlistData = await wishlistResponse.json()
      console.log('[v0] Wishlist API response:', wishlistData)
      
      const { wishlist } = wishlistData
      console.log('[v0] Wishlist product IDs:', wishlist)
      console.log('[v0] Wishlist type:', typeof wishlist)
      console.log('[v0] Wishlist is array:', Array.isArray(wishlist))

      if (!wishlist || wishlist.length === 0) {
        console.log('[v0] Wishlist is empty')
        setProducts([])
        return
      }

      // Fetch product details for all product IDs in wishlist
      // The wishlist can contain Sanity _id, product id field, or slug
      const query = `
        *[_type == "product" && (_id in $productIds || id in $productIds || slug.current in $productIds)] {
          _id,
          id,
          name,
          slug {
            current
          },
          price,
          color,
          category,
          image {
            asset-> {
              _id,
              url
            }
          },
          gender,
          featured,
          sizeInventory[] {
            size,
            quantity
          }
        }
      `

      console.log('[v0] Fetching products with IDs:', wishlist)
      const productsData = await client.fetch(query, { productIds: wishlist })
      console.log('[v0] Fetched wishlist products:', productsData)
      console.log('[v0] Products count:', productsData?.length || 0)
      
      setProducts(productsData || [])
    } catch (err) {
      console.error('[v0] Error fetching wishlist products:', err)
      setError(err instanceof Error ? err.message : 'Failed to load wishlist')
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

  // Determine gender for ProductGrid - use the first product's gender or default
  const gender = (products[0]?.gender?.toLowerCase() as 'men' | 'women' | 'kids') || 'women'

  console.log('[v0] Rendering ProductGrid with', products.length, 'products and gender:', gender)

  return <ProductGrid products={products} gender={gender} />
}

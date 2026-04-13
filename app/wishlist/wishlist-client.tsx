'use client'

import { useEffect, useState } from 'react'
import { ProductGrid } from '@/components/ProductFilters/ProductGrid'
import type { SanityProduct } from '@/lib/sanity-queries'

export function WishlistClient() {
  const [products, setProducts] = useState<SanityProduct[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    console.log('[v0] Wishlist component mounted, starting fetch')
    fetchWishlistProducts()
  }, [])

  const fetchWishlistProducts = async () => {
    try {
      setIsLoading(true)
      setError(null)
      console.log('[v0] [WISHLIST] Starting wishlist fetch')

      // Fetch user's wishlist (array of product IDs)
      console.log('[v0] [WISHLIST] Step 1: Calling /api/user/wishlist')
      const wishlistResponse = await fetch('/api/user/wishlist', {
        method: 'GET',
      })

      console.log('[v0] [WISHLIST] Step 1 Response Status:', wishlistResponse.status)
      console.log('[v0] [WISHLIST] Step 1 Response Headers:', Object.fromEntries(wishlistResponse.headers.entries()))
      
      if (!wishlistResponse.ok) {
        console.error('[v0] [WISHLIST] ERROR: Wishlist API response not OK:', wishlistResponse.status)
        const errorData = await wishlistResponse.json()
        console.error('[v0] [WISHLIST] Error response data:', errorData)
        throw new Error(`Failed to fetch wishlist: ${wishlistResponse.status}`)
      }

      const wishlistData = await wishlistResponse.json()
      console.log('[v0] [WISHLIST] Step 1 Full Response Data:', JSON.stringify(wishlistData, null, 2))
      console.log('[v0] [WISHLIST] Step 1 Response success field:', wishlistData.success)
      console.log('[v0] [WISHLIST] Step 1 Response error field:', wishlistData.error)
      
      const { wishlist } = wishlistData
      console.log('[v0] [WISHLIST] Extracted wishlist array from response:', wishlist)
      console.log('[v0] [WISHLIST] Wishlist type:', typeof wishlist)
      console.log('[v0] [WISHLIST] Is array:', Array.isArray(wishlist))
      console.log('[v0] [WISHLIST] Wishlist length:', wishlist?.length || 0)
      console.log('[v0] [WISHLIST] Wishlist value:', wishlist)

      if (!wishlist) {
        console.log('[v0] [WISHLIST] Wishlist field is null/undefined')
        console.log('[v0] [WISHLIST] Calling debug endpoint to see actual user data structure')
        try {
          const debugResponse = await fetch('/api/debug/wishlist')
          if (debugResponse.ok) {
            const debugData = await debugResponse.json()
            console.log('[v0] [WISHLIST] DEBUG RESPONSE:', JSON.stringify(debugData, null, 2))
          }
        } catch (debugErr) {
          console.error('[v0] [WISHLIST] Debug fetch error:', debugErr)
        }
        setProducts([])
        setIsLoading(false)
        return
      }

      if (!Array.isArray(wishlist)) {
        console.log('[v0] [WISHLIST] ERROR: Wishlist is not an array, type is:', typeof wishlist)
        setProducts([])
        setIsLoading(false)
        return
      }

      if (wishlist.length === 0) {
        console.log('[v0] [WISHLIST] Wishlist is empty, setting empty products')
        setProducts([])
        setIsLoading(false)
        return
      }

      // Log each product ID in wishlist
      console.log('[v0] [WISHLIST] Wishlist product IDs:')
      wishlist.forEach((id: string, index: number) => {
        console.log(`  [${index}]: ${id} (type: ${typeof id}, length: ${String(id).length})`)
      })

      // Fetch product details via the products API endpoint
      const productIds = wishlist.join(',')
      const encodedIds = encodeURIComponent(productIds)
      const productsUrl = `/api/products/wishlist?ids=${encodedIds}`
      
      console.log('[v0] [WISHLIST] Step 2: Calling products API')
      console.log('[v0] [WISHLIST] Products URL:', productsUrl)
      console.log('[v0] [WISHLIST] Product IDs being fetched:', productIds)
      console.log('[v0] [WISHLIST] Product IDs count:', wishlist.length)
      
      const productsResponse = await fetch(productsUrl, {
        method: 'GET',
      })

      console.log('[v0] [WISHLIST] Step 2 Response Status:', productsResponse.status)
      if (!productsResponse.ok) {
        console.error('[v0] [WISHLIST] ERROR: Products API response not OK:', productsResponse.status)
        const errorData = await productsResponse.json()
        console.error('[v0] [WISHLIST] Error response data:', errorData)
        throw new Error(`Failed to fetch products: ${productsResponse.status}`)
      }

      const productsData = await productsResponse.json()
      console.log('[v0] [WISHLIST] Step 2 Full Response Data:', JSON.stringify(productsData, null, 2))
      console.log('[v0] [WISHLIST] Fetched products from API:', productsData.products)
      console.log('[v0] [WISHLIST] Products type:', typeof productsData.products)
      console.log('[v0] [WISHLIST] Is products array:', Array.isArray(productsData.products))
      console.log('[v0] [WISHLIST] Products count:', productsData.products?.length || 0)
      
      if (productsData.products && productsData.products.length > 0) {
        console.log('[v0] [WISHLIST] First product structure:')
        console.log(JSON.stringify(productsData.products[0], null, 2))
      }

      const finalProducts = productsData.products || []
      console.log('[v0] [WISHLIST] Setting products state with', finalProducts.length, 'items')
      console.log('[v0] [WISHLIST] Final products to set:', finalProducts.map(p => ({ 
        _id: p._id, 
        name: p.name,
        price: p.price,
        gender: p.gender
      })))
      
      setProducts(finalProducts)
      console.log('[v0] [WISHLIST] Products state set successfully')

    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err)
      console.error('[v0] [WISHLIST] ERROR:', errorMsg)
      console.error('[v0] [WISHLIST] Full error:', err)
      setError(errorMsg)
    } finally {
      console.log('[v0] [WISHLIST] Fetch complete, setting isLoading to false')
      setIsLoading(false)
    }
  }

  console.log('[v0] [WISHLIST] Rendering - isLoading:', isLoading, 'error:', error, 'products count:', products.length)

  if (isLoading) {
    console.log('[v0] [WISHLIST] Rendering loading state')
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
    console.log('[v0] [WISHLIST] Rendering error state:', error)
    return (
      <div className="p-8 bg-destructive/10 border border-destructive/30 rounded-lg">
        <p className="text-destructive">Failed to load wishlist: {error}</p>
        <p className="text-xs text-muted-foreground mt-2">Check console logs for more details</p>
      </div>
    )
  }

  if (products.length === 0) {
    console.log('[v0] [WISHLIST] Rendering empty state')
    return (
      <div className="py-16 text-center">
        <p className="text-lg text-muted-foreground mb-6">Your wishlist is empty</p>
        <a href="/" className="inline-block px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
          Start Shopping
        </a>
      </div>
    )
  }

  // Render ProductGrid with fetched products
  console.log('[v0] [WISHLIST] Rendering ProductGrid with', products.length, 'products')
  console.log('[v0] [WISHLIST] Products being passed to grid:', products.map(p => ({ 
    _id: p._id, 
    name: p.name, 
    price: p.price,
    gender: p.gender 
  })))

  return <ProductGrid products={products} />
}

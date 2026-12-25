'use client'

import { Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useState, useEffect } from 'react'
import { useAuth } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'

interface AddToWishlistProps {
  productId: string
  productName?: string
  variant?: 'default' | 'icon'
}

export function AddToWishlist({
  productId,
  productName = 'Product',
  variant = 'default',
}: AddToWishlistProps) {
  const { isSignedIn } = useAuth()
  const router = useRouter()
  const [isInWishlist, setIsInWishlist] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    // Check if product is in wishlist
    const checkWishlist = async () => {
      try {
        const response = await fetch('/api/user/wishlist')
        if (response.ok) {
          const data = await response.json()
          setIsInWishlist(data.wishlist.includes(productId))
        }
      } catch (error) {
        console.error('[v0] Error checking wishlist:', error)
      }
    }

    if (isSignedIn) {
      checkWishlist()
    }
  }, [productId, isSignedIn])

  const handleWishlistToggle = async () => {
    if (!isSignedIn) {
      router.push('/sign-in')
      return
    }

    setIsLoading(true)
    try {
      const method = isInWishlist ? 'DELETE' : 'POST'
      // Store product slug as the identifier since it's unique and user-friendly
      const wishlistId = typeof productId === 'string' ? productId : productId
      console.log('[v0] Toggling wishlist with ID:', wishlistId)
      
      const response = await fetch('/api/user/wishlist', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: wishlistId }),
      })

      if (response.ok) {
        setIsInWishlist(!isInWishlist)
      } else {
        const error = await response.json()
        console.error('[v0] Wishlist error:', error.error)
      }
    } catch (error) {
      console.error('[v0] Error updating wishlist:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (variant === 'icon') {
    return (
      <button
        onClick={handleWishlistToggle}
        disabled={isLoading}
        className={`p-2 rounded-full transition-colors ${
          isInWishlist
            ? 'bg-red-500/10 text-red-500'
            : 'bg-secondary text-muted-foreground hover:text-foreground'
        } disabled:opacity-50`}
        title={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        aria-label={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        <Heart
          className={`w-5 h-5 ${isInWishlist ? 'fill-current' : ''}`}
        />
      </button>
    )
  }

  return (
    <Button
      onClick={handleWishlistToggle}
      disabled={isLoading}
      className="w-full h-12 text-base flex items-center justify-center gap-2"
      size="lg"
      variant={isInWishlist ? 'default' : 'outline'}
    >
      <Heart className={`w-5 h-5 ${isInWishlist ? 'fill-current' : ''}`} />
      {isInWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
    </Button>
  )
}

'use client'

import { useEffect, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { useCart } from '@/contexts/cart-context'

export function CartRestoration() {
  const { isSignedIn, isLoaded } = useUser()
  const { loadCartFromSanity } = useCart()
  const [hasRestored, setHasRestored] = useState(false)

  useEffect(() => {
    // Don't do anything until Clerk is fully loaded
    if (!isLoaded) {
      console.log('[v0] Clerk still loading, waiting...')
      return
    }

    // Only attempt cart restoration if user is signed in
    if (isSignedIn && !hasRestored) {
      console.log('[v0] User signed in and Clerk loaded, attempting cart restoration')
      
      // Use a small delay to ensure API is ready
      const timer = setTimeout(() => {
        loadCartFromSanity()
          .then(() => {
            console.log('[v0] Cart restoration completed')
            setHasRestored(true)
          })
          .catch((error) => {
            console.warn('[v0] Cart restoration encountered an error (non-critical):', error instanceof Error ? error.message : 'Unknown error')
            setHasRestored(true)
          })
      }, 100)

      return () => clearTimeout(timer)
    }

    // Reset restoration flag when user signs out
    if (!isSignedIn && hasRestored) {
      console.log('[v0] User signed out, resetting restoration flag')
      setHasRestored(false)
    }
  }, [isSignedIn, isLoaded, hasRestored, loadCartFromSanity])

  return null
}

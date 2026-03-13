'use client'

import { useEffect, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { useCart } from '@/contexts/cart-context'

export function CartRestoration() {
  const { isSignedIn, isLoaded } = useUser()
  const { loadCartFromSanity } = useCart()
  const [hasRestored, setHasRestored] = useState(false)

  useEffect(() => {
    if (!isLoaded) return

    // Only restore cart once when user first signs in
    if (isSignedIn && !hasRestored) {
      console.log('[v0] User signed in, loading cart from Sanity')
      loadCartFromSanity()
        .then(() => {
          console.log('[v0] Cart restoration completed')
          setHasRestored(true)
        })
        .catch((error) => {
          console.error('[v0] Cart restoration failed, continuing without error:', error)
          setHasRestored(true)
        })
    }

    // Reset restoration flag when user signs out
    if (!isSignedIn) {
      setHasRestored(false)
    }
  }, [isSignedIn, isLoaded, hasRestored, loadCartFromSanity])

  return null
}

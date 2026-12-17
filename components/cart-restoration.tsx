'use client'

import { useEffect, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { useCart } from '@/contexts/cart-context'

export function CartRestoration() {
  const { isSignedIn, isLoaded } = useUser()
  const { loadCartFromDb } = useCart()
  const [hasRestored, setHasRestored] = useState(false)

  useEffect(() => {
    if (!isLoaded) {
      return
    }

    if (isSignedIn && !hasRestored) {
      const timer = setTimeout(() => {
        loadCartFromDb()
          .then(() => {
            setHasRestored(true)
          })
          .catch(() => {
            setHasRestored(true)
          })
      }, 100)

      return () => clearTimeout(timer)
    }

    if (!isSignedIn && hasRestored) {
      setHasRestored(false)
    }
  }, [isSignedIn, isLoaded, hasRestored, loadCartFromDb])

  return null
}

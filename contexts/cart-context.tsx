'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'

export interface CartItem {
  id: string
  productId: string
  slug?: string
  productName: string
  price: number
  color: string
  size: string
  quantity: number
  gender?: string
  image?: {
    asset?: {
      url?: string
    }
  }
}

interface CartContextType {
  items: CartItem[]
  addToCart: (item: CartItem) => void
  removeFromCart: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearCart: () => void
  totalItems: number
  totalPrice: number
  syncCartToSanity: () => Promise<void>
  loadCartFromSanity: () => Promise<void>
  clearSavedCart: () => Promise<void>
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isLoaded, setIsLoaded] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const { isSignedIn } = useUser()

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cart')
    if (savedCart) {
      try {
        setItems(JSON.parse(savedCart))
      } catch (error) {
        console.error('Failed to load cart:', error)
      }
    }
    setIsLoaded(true)
  }, [])

  // Save cart to localStorage whenever items change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('cart', JSON.stringify(items))
    }
  }, [items, isLoaded])

  const addToCart = (newItem: CartItem) => {
    setItems((prevItems) => {
      const existingItem = prevItems.find(
        (item) =>
          item.productId === newItem.productId &&
          item.size === newItem.size &&
          item.color === newItem.color
      )

      if (existingItem) {
        return prevItems.map((item) =>
          item.id === existingItem.id
            ? { ...item, quantity: item.quantity + newItem.quantity }
            : item
        )
      }

      return [...prevItems, newItem]
    })
  }

  const removeFromCart = (id: string) => {
    setItems((prevItems) => prevItems.filter((item) => item.id !== id))
  }

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id)
      return
    }

    setItems((prevItems) =>
      prevItems.map((item) => (item.id === id ? { ...item, quantity } : item))
    )
  }

  const clearCart = () => {
    setItems([])
  }

  const syncCartToSanity = async () => {
    if (!isSignedIn) {
      console.log('[v0] User not signed in, skipping cart sync')
      return
    }

    if (isSyncing) {
      console.log('[v0] Cart sync already in progress')
      return
    }

    try {
      setIsSyncing(true)
      console.log('[v0] Syncing cart to Sanity with', items.length, 'items')

      const response = await fetch('/api/user/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ cart: items }),
      })

      if (!response.ok) {
        throw new Error('Failed to sync cart to Sanity')
      }

      const data = await response.json()
      console.log('[v0] Cart synced successfully:', data)
    } catch (error) {
      console.error('[v0] Error syncing cart to Sanity:', error)
      throw error
    } finally {
      setIsSyncing(false)
    }
  }

  const loadCartFromSanity = async () => {
    if (!isSignedIn) {
      console.log('[v0] User not signed in, skipping cart load')
      return
    }

    try {
      console.log('[v0] Loading cart from Sanity')

      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 second timeout

      const response = await fetch('/api/user/cart', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        console.warn('[v0] Cart API returned status', response.status)
        return
      }

      const data = await response.json()
      const savedCart = data.cart || []

      if (savedCart.length > 0) {
        console.log('[v0] Loaded', savedCart.length, 'items from Sanity')
        // Override local cart with saved cart if it exists in Sanity
        setItems(savedCart)
        localStorage.setItem('cart', JSON.stringify(savedCart))
      } else {
        console.log('[v0] No saved cart found in Sanity')
      }
    } catch (error) {
      // Silently handle errors - network issues or timeouts shouldn't break the app
      if (error instanceof Error && error.name === 'AbortError') {
        console.warn('[v0] Cart load timeout')
      } else {
        console.warn('[v0] Non-critical error loading cart from Sanity:', error instanceof Error ? error.message : 'Unknown error')
      }
    }
  }

  const clearSavedCart = async () => {
    if (!isSignedIn) {
      console.log('[v0] User not signed in, skipping clear saved cart')
      return
    }

    try {
      console.log('[v0] Clearing saved cart from Sanity')

      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000)

      const response = await fetch('/api/user/cart', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        console.warn('[v0] Clear cart API returned status', response.status)
        return
      }

      console.log('[v0] Saved cart cleared successfully')
    } catch (error) {
      // Non-critical error - don't throw
      if (error instanceof Error && error.name === 'AbortError') {
        console.warn('[v0] Clear cart timeout')
      } else {
        console.warn('[v0] Error clearing saved cart (non-critical):', error instanceof Error ? error.message : 'Unknown error')
      }
    }
  }

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <CartContext.Provider
      value={{ 
        items, 
        addToCart, 
        removeFromCart, 
        updateQuantity, 
        clearCart, 
        totalItems, 
        totalPrice,
        syncCartToSanity,
        loadCartFromSanity,
        clearSavedCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}

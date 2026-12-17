'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useCart } from '@/contexts/cart-context'
import { ShoppingCart, Plus, Minus } from 'lucide-react'

interface AddToCartProps {
  productId: string
  productSlug?: string
  productName: string
  price: number
  selectedSize: string | null
  productColor: string
  gender?: string
  image?: {
    asset?: {
      url?: string
    }
  }
  quantity?: number
}

export function AddToCart({
  productId,
  productSlug,
  productName,
  price,
  selectedSize,
  productColor,
  gender,
  image,
  quantity: externalQuantity,
}: AddToCartProps) {
  const [internalQuantity, setInternalQuantity] = useState(1)
  const [isAdded, setIsAdded] = useState(false)
  const { addToCart } = useCart()

  // Use external quantity if provided (even if 0), otherwise use internal state
  const hasExternalQuantity = externalQuantity !== undefined
  const quantity = hasExternalQuantity ? externalQuantity : internalQuantity

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert('Please select a size')
      return
    }
    if (quantity <= 0) {
      alert('Please select a quantity of at least 1')
      return
    }

    addToCart({
      id: `${productId}-${selectedSize}-${productColor}-${Date.now()}`,
      productId,
      slug: productSlug,
      productName,
      price,
      color: productColor,
      size: selectedSize,
      quantity,
      gender,
      image,
    })

    setIsAdded(true)
    setTimeout(() => setIsAdded(false), 2000)
  }

  return (
    <div className="space-y-0">
      {/* Only show quantity selector if no external quantity provided */}
      {!hasExternalQuantity && (
        <div className="flex items-center justify-between border border-border rounded-lg p-3 bg-secondary mb-3">
          <span className="text-sm font-medium">Quantity:</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setInternalQuantity(Math.max(1, internalQuantity - 1))}
              className="p-1 hover:bg-background rounded transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center font-semibold">{internalQuantity}</span>
            <button
              onClick={() => setInternalQuantity(internalQuantity + 1)}
              className="p-1 hover:bg-background rounded transition-colors"
              aria-label="Increase quantity"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Add to Cart Button */}
      <Button
        onClick={handleAddToCart}
        disabled={!selectedSize || quantity <= 0}
        className="w-full h-12 text-base flex items-center justify-center gap-2"
        size="lg"
        variant={isAdded ? 'default' : 'outline'}
      >
        <ShoppingCart className="w-5 h-5" />
        {isAdded ? 'Added to cart!' : 'Add to Cart'}
      </Button>
    </div>
  )
}

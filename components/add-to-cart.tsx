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
}: AddToCartProps) {
  const [quantity, setQuantity] = useState(1)
  const [isAdded, setIsAdded] = useState(false)
  const { addToCart } = useCart()

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert('Please select a size')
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
    <div className="space-y-3">
      {/* Quantity Selector */}
      <div className="flex items-center justify-between border border-border rounded-lg p-3 bg-secondary">
        <span className="text-sm font-medium">Quantity:</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            className="p-1 hover:bg-background rounded transition-colors"
            aria-label="Decrease quantity"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="w-8 text-center font-semibold">{quantity}</span>
          <button
            onClick={() => setQuantity(quantity + 1)}
            className="p-1 hover:bg-background rounded transition-colors"
            aria-label="Increase quantity"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Add to Cart Button */}
      <Button
        onClick={handleAddToCart}
        disabled={!selectedSize}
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

'use client'

import { useState } from 'react'
import { SizeSelection } from '@/components/size-selection'
import { AddToCart } from '@/components/add-to-cart'
import { AddToWishlist } from '@/components/add-to-wishlist'

interface ProductDetailClientProps {
  productId: string
  productSlug?: string
  productName: string
  price: number
  productColor: string
  gender?: string
  sizeInventory: Array<{
    size: string
    quantity: number
  }>
  image?: {
    asset?: {
      url?: string
    }
  }
}

export function ProductDetailClient({
  productId,
  productSlug,
  productName,
  price,
  productColor,
  gender,
  sizeInventory,
  image,
}: ProductDetailClientProps) {
  const [selectedSize, setSelectedSize] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)

  return (
    <div className="space-y-3">
      <SizeSelection
        sizes={sizeInventory || []}
        onSizeSelect={setSelectedSize}
        selectedSize={selectedSize}
      />
      {/* Quantity Selector - With Label and Disabled State */}
      <div className="flex items-center gap-3 border border-border rounded-lg bg-secondary p-3">
        <span className="text-sm font-medium whitespace-nowrap">Quantity:</span>
        <div className="flex items-center flex-1 justify-between gap-2">
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            disabled={!selectedSize}
            className="flex-1 py-2 hover:bg-background/50 transition-colors text-center font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span className="flex-1 text-center font-semibold py-2 border-x border-border">{quantity}</span>
          <button
            onClick={() => selectedSize && setQuantity(quantity + 1)}
            disabled={!selectedSize}
            className="flex-1 py-2 hover:bg-background/50 transition-colors text-center font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
      </div>
      {/* Add to Cart and Wishlist Buttons - Same Line */}
      <div className="grid grid-cols-2 gap-3">
        <AddToCart
          productId={productId}
          productSlug={productSlug}
          productName={productName}
          price={price}
          selectedSize={selectedSize}
          productColor={productColor}
          gender={gender}
          image={image}
          quantity={quantity}
        />
        <AddToWishlist
          productId={productId}
          productName={productName}
          variant="default"
        />
      </div>
    </div>
  )
}

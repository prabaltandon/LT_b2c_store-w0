'use client'

import { useState } from 'react'
import { SizeSelection } from '@/components/size-selection'
import { AddToCart } from '@/components/add-to-cart'
import { AddToWishlist } from '@/components/add-to-wishlist'

export interface ProductDetailClientProps {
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
  const availableSizes = (sizeInventory || []).filter((s) => s.quantity > 0)
  const initialSingleSize = availableSizes.length === 1 ? availableSizes[0].size : null

  const [selectedSize, setSelectedSize] = useState<string | null>(initialSingleSize)
  const [quantity, setQuantity] = useState<number>(initialSingleSize ? 1 : 0)

  const selectedSizeOption = availableSizes.find((s) => s.size === selectedSize)
  const maxStock = selectedSizeOption?.quantity ?? 0

  const handleSizeSelect = (size: string) => {
    setSelectedSize(size)
    const option = availableSizes.find((s) => s.size === size)
    const stock = option?.quantity ?? 0
    if (stock <= 0) {
      setQuantity(0)
      return
    }
    setQuantity((prev) => (prev < 1 ? 1 : Math.min(prev, stock)))
  }

  return (
    <div className="space-y-3">
      <SizeSelection
        sizes={sizeInventory || []}
        onSizeSelect={handleSizeSelect}
        selectedSize={selectedSize}
      />
      {/* Quantity Selector - Right Aligned with Label, Matching Add to Cart Button Styling */}
      <div className="flex items-center justify-between border border-border rounded-lg bg-secondary h-12 px-4">
        <span className="text-base font-medium">Quantity:</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => selectedSize && setQuantity((prev) => Math.max(1, prev - 1))}
            disabled={!selectedSize || quantity <= 1}
            className="px-3 py-2 hover:bg-background/50 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span className="w-8 text-center font-semibold">{quantity}</span>
          <button
            type="button"
            onClick={() =>
              selectedSize && setQuantity((prev) => (maxStock > 0 ? Math.min(maxStock, prev + 1) : prev + 1))
            }
            disabled={!selectedSize || (maxStock > 0 && quantity >= maxStock)}
            className="px-3 py-2 hover:bg-background/50 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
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

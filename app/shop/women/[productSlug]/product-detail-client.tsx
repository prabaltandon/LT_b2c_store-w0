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

  return (
    <div className="space-y-3">
      <SizeSelection
        sizes={sizeInventory || []}
        onSizeSelect={setSelectedSize}
        selectedSize={selectedSize}
      />
      {/* Quantity Selector */}
      <div className="flex items-center justify-between border border-border rounded-lg p-3 bg-secondary">
        <span className="text-sm font-medium">Quantity:</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSelectedSize(selectedSize)}
            className="p-1 hover:bg-background rounded transition-colors"
            aria-label="Quantity controls"
          >
            {/* Placeholder - quantity controls shown in AddToCart */}
          </button>
        </div>
      </div>
      {/* Add to Cart and Wishlist Buttons Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <AddToCart
            productId={productId}
            productSlug={productSlug}
            productName={productName}
            price={price}
            selectedSize={selectedSize}
            productColor={productColor}
            gender={gender}
            image={image}
          />
        </div>
        <div>
          <AddToWishlist
            productId={productId}
            productName={productName}
            variant="default"
          />
        </div>
      </div>
    </div>
  )
}

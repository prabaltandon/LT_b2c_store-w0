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
    <div className="space-y-6">
      <SizeSelection
        sizes={sizeInventory || []}
        onSizeSelect={setSelectedSize}
        selectedSize={selectedSize}
      />
      <div className="flex gap-4">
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
        <AddToWishlist
          productId={productId}
          productName={productName}
          variant="default"
        />
      </div>
    </div>
  )
}

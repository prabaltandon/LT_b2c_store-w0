'use client'

import { useState } from 'react'
import { SizeSelection } from '@/components/size-selection'
import { AddToCart } from '@/components/add-to-cart'

interface ProductDetailClientProps {
  productId: string
  productName: string
  price: number
  productColor: string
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
  productName,
  price,
  productColor,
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
      <AddToCart
        productId={productId}
        productName={productName}
        price={price}
        selectedSize={selectedSize}
        productColor={productColor}
        image={image}
      />
    </div>
  )
}

'use client'

import { useState } from 'react'
import { SizeSelection } from '@/components/size-selection'
import { BuyNowButton } from '@/components/buy-now-button'

interface ProductDetailClientProps {
  productId: string
  productName: string
  price: number
  productColor: string
  sizeInventory: Array<{
    size: string
    quantity: number
  }>
}

export function ProductDetailClient({
  productId,
  productName,
  price,
  productColor,
  sizeInventory,
}: ProductDetailClientProps) {
  const [selectedSize, setSelectedSize] = useState<string | null>(null)

  return (
    <div className="space-y-6">
      <SizeSelection
        sizes={sizeInventory || []}
        onSizeSelect={setSelectedSize}
        selectedSize={selectedSize}
      />
      <BuyNowButton
        productId={productId}
        productName={productName}
        price={price}
        selectedSize={selectedSize}
        productColor={productColor}
      />
    </div>
  )
}

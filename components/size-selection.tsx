'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'

interface SizeOption {
  size: string
  quantity: number
}

interface SizeSelectionProps {
  sizes: SizeOption[]
  onSizeSelect: (size: string) => void
  selectedSize: string | null
}

export function SizeSelection({ sizes, onSizeSelect, selectedSize }: SizeSelectionProps) {
  const availableSizes = sizes.filter((s) => s.quantity > 0)

  if (!availableSizes.length) {
    return (
      <div className="space-y-3">
        <p className="text-sm font-medium">Size</p>
        <p className="text-sm text-muted-foreground">This product is currently out of stock in all sizes</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">Select Size</p>
      <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
        {sizes.map((option) => (
          <button
            key={option.size}
            type="button"
            onClick={() => option.quantity > 0 && onSizeSelect(option.size)}
            className={`py-2 px-3 rounded-lg border-2 transition-all text-sm font-medium ${
              selectedSize === option.size
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border hover:border-primary'
            } ${option.quantity <= 0 ? 'opacity-50 cursor-not-allowed line-through' : 'cursor-pointer'}`}
            disabled={option.quantity <= 0}
          >
            {option.size}
          </button>
        ))}
      </div>
      {selectedSize && (
        <p className="text-xs text-muted-foreground">
          {availableSizes.find((s) => s.size === selectedSize)?.quantity} items available
        </p>
      )}
    </div>
  )
}

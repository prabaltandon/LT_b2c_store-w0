'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'

interface BuyNowButtonProps {
  productId: string
  productName: string
  price: number
  selectedSize: string | null
  productColor: string
}

export function BuyNowButton({ productId, productName, price, selectedSize, productColor }: BuyNowButtonProps) {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleBuyNow = async () => {
    if (!selectedSize) {
      alert('Please select a size')
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productId,
          productName,
          price,
          size: selectedSize,
          color: productColor,
          quantity: 1,
        }),
      })

      const data = await response.json()

      if (data.url) {
        router.push(data.url)
      } else {
        alert('Failed to create checkout session')
      }
    } catch (error) {
      console.error('Checkout error:', error)
      alert('An error occurred during checkout')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Button
      onClick={handleBuyNow}
      disabled={!selectedSize || isLoading}
      className="w-full h-12 text-base"
      size="lg"
    >
      {isLoading ? 'Creating checkout...' : 'Buy Now'}
    </Button>
  )
}

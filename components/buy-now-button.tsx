'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import Script from 'next/script'

interface BuyNowButtonProps {
  productId: string
  productName: string
  price: number
  selectedSize: string | null
  productColor: string
}

declare global {
  interface Window {
    Razorpay: any
  }
}

export function BuyNowButton({ productId, productName, price, selectedSize, productColor }: BuyNowButtonProps) {
  const [isLoading, setIsLoading] = useState(false)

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

      if (!data.orderId) {
        alert('Failed to create order')
        setIsLoading(false)
        return
      }

      // Open Razorpay payment modal
      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'Lagorithreads',
        description: `${productName} - Size: ${selectedSize}`,
        order_id: data.orderId,
        handler: function (response: any) {
          // Payment successful
          alert(`Payment successful! Payment ID: ${response.razorpay_payment_id}`)
          // You can send this to your backend to verify and create an order
        },
        prefill: {
          name: 'Customer',
          email: 'customer@example.com',
          contact: '9999999999',
        },
        theme: {
          color: '#000000',
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.open()
    } catch (error) {
      console.error('Checkout error:', error)
      alert('An error occurred during checkout')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="lazyOnload"
      />
      <Button
        onClick={handleBuyNow}
        disabled={!selectedSize || isLoading}
        className="w-full h-12 text-base"
        size="lg"
      >
        {isLoading ? 'Creating order...' : 'Buy Now'}
      </Button>
    </>
  )
}

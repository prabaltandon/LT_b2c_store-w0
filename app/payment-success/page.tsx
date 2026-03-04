'use client'

import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle, AlertCircle, Loader } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [orderData, setOrderData] = useState<any>(null)
  const [message, setMessage] = useState('')

  const orderId = searchParams.get('order_id')
  const paymentStatus = searchParams.get('status')

  useEffect(() => {
    if (!orderId) {
      setStatus('error')
      setMessage('Invalid order ID')
      return
    }

    // Verify payment and fetch order details
    const verifyPayment = async () => {
      try {
        const response = await fetch(`/api/orders/${orderId}`)
        
        if (!response.ok) {
          setStatus('error')
          setMessage('Failed to verify payment. Please contact support.')
          return
        }

        const data = await response.json()
        setOrderData(data.order)

        if (data.order.payment?.status === 'success') {
          setStatus('success')
          setMessage('Payment successful! Your order has been confirmed.')
        } else {
          setStatus('error')
          setMessage('Payment verification failed. Please try again.')
        }
      } catch (error) {
        console.error('[v0] Payment verification error:', error)
        setStatus('error')
        setMessage('An error occurred while verifying your payment.')
      }
    }

    verifyPayment()
  }, [orderId])

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-card border border-border rounded-lg p-8 text-center">
        {status === 'loading' && (
          <>
            <div className="flex justify-center mb-4">
              <Loader className="w-12 h-12 text-primary animate-spin" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Processing Payment</h1>
            <p className="text-muted-foreground">
              Please wait while we confirm your payment...
            </p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="flex justify-center mb-4">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Payment Successful!</h1>
            <p className="text-muted-foreground mb-6">{message}</p>

            {orderData && (
              <div className="bg-secondary/50 rounded-lg p-4 mb-6 text-left">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Order Number:</span>
                    <span className="font-semibold">{orderData.orderNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Amount:</span>
                    <span className="font-semibold">
                      ₹{(orderData.totalAmount / 100).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status:</span>
                    <span className="font-semibold capitalize">{orderData.status}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <Button asChild className="w-full">
                <Link href="/orders">View Your Orders</Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link href="/">Continue Shopping</Link>
              </Button>
            </div>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="flex justify-center mb-4">
              <AlertCircle className="w-12 h-12 text-destructive" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Payment Failed</h1>
            <p className="text-muted-foreground mb-6">{message}</p>

            <div className="space-y-3">
              <Button asChild className="w-full">
                <Link href="/checkout">Try Again</Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link href="/">Back to Shopping</Link>
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

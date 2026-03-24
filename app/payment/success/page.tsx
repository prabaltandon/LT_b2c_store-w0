'use client'

import { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { CheckCircle2 } from 'lucide-react'

export default function PaymentSuccessPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const orderId = searchParams.get('orderId')
  const status = searchParams.get('status')

  useEffect(() => {
    // Log payment success for analytics
    if (status === 'success' || status === 'SUCCESSFUL') {
      console.log('[v0] Payment successful for order:', orderId)
    }
  }, [orderId, status])

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-6 flex justify-center">
          <CheckCircle2 className="w-16 h-16 text-green-600" />
        </div>

        <h1 className="text-3xl font-semibold mb-2">Payment Successful!</h1>
        <p className="text-muted-foreground mb-6">
          Thank you for your purchase. Your order has been confirmed.
        </p>

        {orderId && (
          <div className="bg-secondary p-4 rounded-lg mb-6">
            <p className="text-sm text-muted-foreground">Order ID</p>
            <p className="font-mono font-semibold text-sm break-all">{orderId}</p>
          </div>
        )}

        <p className="text-sm text-muted-foreground mb-8">
          You will receive an email confirmation shortly with tracking information.
        </p>

        <div className="space-y-3">
          <Link href="/account/orders" className="block">
            <Button className="w-full">View My Orders</Button>
          </Link>
          <Link href="/" className="block">
            <Button variant="outline" className="w-full">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}

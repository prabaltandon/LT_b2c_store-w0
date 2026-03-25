'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { CheckCircle2, AlertCircle, Clock } from 'lucide-react'

interface VerificationResult {
  verified: boolean
  status: 'success' | 'pending' | 'failed'
  message: string
}

export default function PaymentSuccessPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const orderId = searchParams.get('orderId')
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null)
  const [isVerifying, setIsVerifying] = useState(true)
  const [verificationError, setVerificationError] = useState<string | null>(null)

  useEffect(() => {
    async function verifyPayment() {
      if (!orderId) {
        console.log('[v0] No order ID provided')
        setIsVerifying(false)
        setVerificationError('No order ID provided')
        return
      }

      try {
        console.log('[v0] Starting payment verification for order:', orderId)
        setIsVerifying(true)
        setVerificationError(null)

        // Call backend to verify payment with Cashfree
        const response = await fetch(`/api/payment/verify-payment?orderId=${orderId}`)
        const result: VerificationResult = await response.json()

        console.log('[v0] Payment verification result:', result)

        setVerificationResult(result)

        if (!response.ok && result.status === 'failed') {
          setVerificationError(result.message || 'Payment verification failed')
        }
      } catch (error) {
        console.error('[v0] Error verifying payment:', error)
        setVerificationError(
          error instanceof Error ? error.message : 'Failed to verify payment. Please contact support.'
        )
      } finally {
        setIsVerifying(false)
      }
    }

    verifyPayment()
  }, [orderId])

  // Show loading state while verifying
  if (isVerifying) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="mb-6 flex justify-center">
            <Spinner className="w-12 h-12" />
          </div>
          <h1 className="text-2xl font-semibold mb-2">Verifying Payment</h1>
          <p className="text-muted-foreground">
            Please wait while we verify your payment with our payment gateway...
          </p>
        </div>
      </div>
    )
  }

  // Show verification error
  if (verificationError || (verificationResult && verificationResult.status === 'failed')) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="mb-6 flex justify-center">
            <AlertCircle className="w-16 h-16 text-destructive" />
          </div>
          <h1 className="text-3xl font-semibold mb-2">Payment Failed</h1>
          <p className="text-muted-foreground mb-6">
            {verificationError || verificationResult?.message || 'Your payment could not be verified.'}
          </p>
          {orderId && (
            <div className="bg-secondary p-4 rounded-lg mb-6">
              <p className="text-sm text-muted-foreground">Order ID</p>
              <p className="font-mono font-semibold text-sm break-all">{orderId}</p>
            </div>
          )}
          <div className="space-y-3">
            <Link href="/checkout" className="block">
              <Button className="w-full">Try Again</Button>
            </Link>
            <Link href="/" className="block">
              <Button variant="outline" className="w-full">
                Return to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // Show pending status
  if (verificationResult && verificationResult.status === 'pending') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="mb-6 flex justify-center">
            <Clock className="w-16 h-16 text-yellow-600" />
          </div>
          <h1 className="text-3xl font-semibold mb-2">Payment Pending</h1>
          <p className="text-muted-foreground mb-6">
            Your payment is still being processed. Please check back in a few moments or contact support if you have any concerns.
          </p>
          {orderId && (
            <div className="bg-secondary p-4 rounded-lg mb-6">
              <p className="text-sm text-muted-foreground">Order ID</p>
              <p className="font-mono font-semibold text-sm break-all">{orderId}</p>
            </div>
          )}
          <div className="space-y-3">
            <Button onClick={() => router.refresh()} className="w-full">
              Refresh Status
            </Button>
            <Link href="/" className="block">
              <Button variant="outline" className="w-full">
                Return to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // Show success state (default case)
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-6 flex justify-center">
          <CheckCircle2 className="w-16 h-16 text-green-600" />
        </div>

        <h1 className="text-3xl font-semibold mb-2">Payment Successful!</h1>
        <p className="text-muted-foreground mb-6">
          Thank you for your purchase. Your payment has been verified and confirmed.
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

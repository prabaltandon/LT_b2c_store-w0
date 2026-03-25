'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { Confetti } from '@/components/confetti'
import { useCart } from '@/contexts/cart-context'
import { CheckCircle2, AlertCircle, Clock, Mail } from 'lucide-react'

interface VerificationResult {
  verified: boolean
  status: 'success' | 'pending' | 'failed'
  message: string
  orderNumber?: string
}

export default function PaymentSuccessPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const orderId = searchParams.get('orderId')
  const { clearCart, clearSavedCart } = useCart()
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null)
  const [isVerifying, setIsVerifying] = useState(true)
  const [verificationError, setVerificationError] = useState<string | null>(null)
  const [showConfetti, setShowConfetti] = useState(false)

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

        // If payment is verified as successful, clear the cart
        if (result.verified && result.status === 'success') {
          console.log('[v0] Payment verified successfully, clearing cart')
          try {
            await clearCart()
            await clearSavedCart()
            console.log('[v0] Cart cleared')
            setShowConfetti(true)
          } catch (error) {
            console.error('[v0] Error clearing cart:', error)
          }
        }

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
  }, [orderId, clearCart, clearSavedCart])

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
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20 flex items-center justify-center px-4">
      {showConfetti && <Confetti />}
      
      <div className="max-w-md w-full">
        {/* Success Icon Animation */}
        <div className="mb-8 flex justify-center">
          <div className="relative">
            <div className="absolute inset-0 bg-green-600/20 rounded-full animate-pulse" style={{ animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }} />
            <CheckCircle2 className="w-20 h-20 text-green-600 relative" />
          </div>
        </div>

        {/* Main Message */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-3 text-foreground">Thank You!</h1>
          <p className="text-lg text-muted-foreground mb-2">
            Your payment has been successfully processed
          </p>
          <p className="text-sm text-muted-foreground">
            Your order is being prepared for shipment
          </p>
        </div>

        {/* Order Confirmation */}
        {orderId && (
          <div className="bg-gradient-to-r from-green-600/10 to-green-600/5 border border-green-600/20 rounded-lg p-6 mb-8">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Order Confirmation Number</p>
            <p className="font-mono font-bold text-xl text-foreground break-all mb-3">{orderId}</p>
            <p className="text-xs text-muted-foreground">
              Keep this number for your records and tracking
            </p>
          </div>
        )}

        {/* Email Confirmation */}
        <div className="bg-secondary/50 rounded-lg p-4 mb-8 flex items-start gap-3">
          <Mail className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-semibold text-sm mb-1">Confirmation Email Sent</p>
            <p className="text-xs text-muted-foreground">
              Check your inbox for order details, tracking information, and shipping updates
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Link href="/account/orders" className="block">
            <Button className="w-full h-11 text-base">View My Orders</Button>
          </Link>
          <Link href="/" className="block">
            <Button variant="outline" className="w-full h-11 text-base">
              Continue Shopping
            </Button>
          </Link>
        </div>

        {/* Support Info */}
        <div className="mt-8 pt-6 border-t border-border/40 text-center">
          <p className="text-xs text-muted-foreground">
            Questions? Contact our <Link href="/contact" className="underline hover:text-foreground">support team</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

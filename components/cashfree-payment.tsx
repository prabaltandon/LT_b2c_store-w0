'use client'

import { useEffect, useState } from 'react'
import { Button } from './ui/button'
import { Spinner } from './ui/spinner'

interface CashfreePaymentProps {
  orderId: string
  sessionId: string
  redirectUrl: string
  onSuccess?: () => void
  onError?: (error: string) => void
}

export function CashfreePayment({
  orderId,
  sessionId,
  redirectUrl,
  onSuccess,
  onError,
}: CashfreePaymentProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handlePayment = async () => {
    try {
      setIsProcessing(true)
      setError(null)

      console.log('[v0] Initiating Cashfree payment with sessionId:', sessionId)

      // For Cashfree v3 API, redirect directly to the payment page
      if (!redirectUrl || !sessionId) {
        throw new Error('Missing payment session details')
      }

      // Construct the redirect URL with session ID
      const paymentUrl = `${redirectUrl}?session_id=${sessionId}`
      
      console.log('[v0] Redirecting to Cashfree payment page:', paymentUrl)
      
      // Redirect to Cashfree payment page
      window.location.href = paymentUrl
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Payment initialization failed'
      setError(errorMessage)
      onError?.(errorMessage)
      console.error('[v0] Payment error:', err)
      setIsProcessing(false)
    }
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div className="p-4 bg-destructive/10 rounded-lg text-destructive text-sm">
          {error}
        </div>
        <Button
          variant="outline"
          onClick={() => {
            setError(null)
            setIsProcessing(false)
          }}
        >
          Try Again
        </Button>
      </div>
    )
  }

  return (
    <Button
      onClick={handlePayment}
      disabled={isProcessing}
      className="w-full h-12"
      size="lg"
    >
      {isProcessing ? (
        <div className="flex items-center gap-2">
          <Spinner className="w-4 h-4" />
          Redirecting to Payment...
        </div>
      ) : (
        'Proceed to Payment'
      )}
    </Button>
  )
}

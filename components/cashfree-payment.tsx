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

declare global {
  interface Window {
    Cashfree?: {
      new (config: Record<string, string>): {
        redirect: () => void
        close: () => void
      }
    }
  }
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
  const [sdkLoaded, setSdkLoaded] = useState(false)

  // Load Cashfree SDK dynamically
  useEffect(() => {
    if (sdkLoaded) return

    const script = document.createElement('script')
    script.src = 'https://sdk.cashfree.com/js/cashfree.js'
    script.async = true
    script.onload = () => {
      console.log('[v0] Cashfree SDK loaded successfully')
      setSdkLoaded(true)
    }
    script.onerror = () => {
      console.error('[v0] Failed to load Cashfree SDK')
      setError('Failed to load payment gateway. Please refresh and try again.')
      onError?.('Failed to load payment gateway')
    }
    document.body.appendChild(script)

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script)
      }
    }
  }, [sdkLoaded, onError])

  const handlePayment = async () => {
    try {
      setIsProcessing(true)
      setError(null)

      console.log('[v0] Initiating Cashfree payment with sessionId:', sessionId)

      if (!sessionId) {
        throw new Error('Session ID is missing')
      }

      if (!window.Cashfree) {
        throw new Error('Payment gateway not ready. Please refresh and try again.')
      }

      // Initialize Cashfree with sandbox mode for test credentials
      const cashfree = new window.Cashfree({
        mode: 'sandbox', // Use sandbox for TEST credentials
      })

      console.log('[v0] Cashfree instance created, redirecting to payment page')

      // Redirect to Cashfree payment page
      cashfree.redirect()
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
      disabled={isProcessing || !sdkLoaded}
      className="w-full h-12"
      size="lg"
    >
      {isProcessing ? (
        <div className="flex items-center gap-2">
          <Spinner className="w-4 h-4" />
          Redirecting to Payment...
        </div>
      ) : !sdkLoaded ? (
        <div className="flex items-center gap-2">
          <Spinner className="w-4 h-4" />
          Loading Payment Gateway...
        </div>
      ) : (
        'Proceed to Payment'
      )}
    </Button>
  )
}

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
      new (config: Record<string, unknown>): {
        checkout: () => Promise<void>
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

    console.log('[v0] Loading Cashfree SDK...')
    const script = document.createElement('script')
    script.src = 'https://sdk.cashfree.com/js/cashfree.js'
    script.async = true
    script.onload = () => {
      console.log('[v0] Cashfree SDK loaded successfully')
      // Small delay to ensure SDK is fully initialized
      setTimeout(() => setSdkLoaded(true), 100)
    }
    script.onerror = () => {
      console.error('[v0] Failed to load Cashfree SDK from:', script.src)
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

      // Initialize Cashfree with session ID for v3 API
      // The session ID is obtained from the backend /api/checkout/cashfree/initiate endpoint
      const cashfree = new window.Cashfree({
        mode: 'sandbox', // Use sandbox for TEST credentials
        sessionToken: sessionId, // Pass the exact session token from backend
      })

      console.log('[v0] Cashfree instance created with session token, opening payment modal')

      // Open the Cashfree payment modal
      await cashfree.checkout()

      console.log('[v0] Payment modal opened')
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
          Opening Payment Modal...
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

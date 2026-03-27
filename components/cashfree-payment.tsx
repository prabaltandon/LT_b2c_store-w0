'use client'

import { useEffect, useState, useRef } from 'react'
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
  const paymentInitiatedRef = useRef(false)

  // Auto-trigger payment when SDK loads and we have session
  useEffect(() => {
    if (sdkLoaded && sessionId && !isProcessing && !paymentInitiatedRef.current && !error) {
      console.log('[v0] Auto-triggering payment modal since SDK is ready')
      paymentInitiatedRef.current = true
      // Trigger payment automatically
      const timer = setTimeout(() => {
        const button = document.querySelector('[data-cashfree-button]') as HTMLButtonElement
        if (button) {
          console.log('[v0] Clicking payment button automatically')
          button.click()
        }
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [sdkLoaded, sessionId, isProcessing, error])

  // Load Cashfree SDK dynamically
  useEffect(() => {
    if (sdkLoaded) return

    console.log('[v0] Loading Cashfree SDK...')
    
    // Check if script already exists
    if (document.querySelector('script[src="https://sdk.cashfree.com/js/cashfree.js"]')) {
      console.log('[v0] Cashfree SDK script already exists in DOM')
      if (window.Cashfree) {
        console.log('[v0] Cashfree SDK already available globally')
        setSdkLoaded(true)
        return
      }
    }

    const script = document.createElement('script')
    script.src = 'https://sdk.cashfree.com/js/cashfree.js'
    script.async = true
    script.onload = () => {
      console.log('[v0] Cashfree SDK loaded successfully')
      console.log('[v0] Window.Cashfree available:', !!window.Cashfree)
      // Small delay to ensure SDK is fully initialized
      setTimeout(() => {
        console.log('[v0] Setting SDK loaded state')
        setSdkLoaded(true)
      }, 100)
    }
    script.onerror = (error) => {
      console.error('[v0] Failed to load Cashfree SDK from:', script.src, 'Error:', error)
      setError('Failed to load payment gateway. Please refresh and try again.')
      onError?.('Failed to load payment gateway')
    }
    document.body.appendChild(script)
    console.log('[v0] Cashfree SDK script appended to body')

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

      console.log('[v0] Payment button clicked')
      console.log('[v0] SDK Loaded:', sdkLoaded)
      console.log('[v0] Session ID:', sessionId)
      console.log('[v0] Window.Cashfree:', !!window.Cashfree)

      if (!sessionId) {
        throw new Error('Session ID is missing')
      }

      if (!sdkLoaded) {
        throw new Error('Payment gateway is still loading. Please wait a moment and try again.')
      }

      if (!window.Cashfree) {
        console.error('[v0] Window.Cashfree is not available')
        throw new Error('Payment gateway not ready. Please refresh and try again.')
      }

      console.log('[v0] Creating Cashfree instance with session token:', sessionId)
      
      // Initialize Cashfree with session ID for v3 API
      // The session ID is obtained from the backend /api/checkout/cashfree/initiate endpoint
      const cashfree = new window.Cashfree({
        mode: 'sandbox', // Use sandbox for TEST credentials
        sessionToken: sessionId, // Pass the exact session token from backend
      })

      console.log('[v0] Cashfree instance created, opening checkout modal')

      // Open the Cashfree payment modal and capture the response
      // IMPORTANT: The Cashfree SDK does NOT throw errors on failure - it returns an error object
      const result = await cashfree.checkout()

      console.log('[v0] Cashfree checkout result:', result)

      // Check for silent errors in the response object
      if (result && result.error) {
        console.error('[v0] Cashfree returned an error:', result.error)
        throw new Error(`Payment gateway error: ${result.error.message || result.error}`)
      }

      if (result && result.status === 'error') {
        console.error('[v0] Cashfree checkout failed with status:', result.status, result)
        throw new Error(`Payment failed: ${result.message || 'Unknown error'}`)
      }

      console.log('[v0] Payment checkout completed successfully')
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Payment initialization failed'
      console.error('[v0] Payment error:', err)
      setError(errorMessage)
      onError?.(errorMessage)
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
      data-cashfree-button="true"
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

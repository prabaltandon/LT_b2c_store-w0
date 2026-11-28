'use client'

import { useEffect, useState } from 'react'
import { Button } from './ui/button'
import { Spinner } from './ui/spinner'

interface CashfreePaymentProps {
  orderId: string
  paymentSessionId: string
  redirectUrl: string
  onSuccess?: () => void
  onError?: (error: string) => void
}

declare global {
  interface Window {
    Cashfree?: {
      new (config: Record<string, unknown>): {
        checkout: () => Promise<{ error?: { message?: string } | string; status?: string; message?: string }>
      }
    }
  }
}

export function CashfreePayment({
  orderId,
  paymentSessionId,
  redirectUrl,
  onSuccess,
  onError,
}: CashfreePaymentProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sdkLoaded, setSdkLoaded] = useState(false)

  // Load Cashfree SDK
  useEffect(() => {
    console.log('[v0] CashfreePayment component mounted with paymentSessionId:', paymentSessionId)
    
    // Don't load if already loading or loaded
    if (sdkLoaded || typeof window === 'undefined') return

    // Check if SDK already exists globally
    if (window.Cashfree) {
      console.log('[v0] Cashfree SDK already available globally')
      setSdkLoaded(true)
      return
    }

    // Check if script is already in DOM
    const existingScript = document.querySelector('script[src*="cashfree"]')
    if (existingScript) {
      console.log('[v0] Cashfree script already in DOM')
      // Wait for it to load
      const checkInterval = setInterval(() => {
        if (window.Cashfree) {
          console.log('[v0] Cashfree SDK became available')
          setSdkLoaded(true)
          clearInterval(checkInterval)
        }
      }, 100)
      return () => clearInterval(checkInterval)
    }

    console.log('[v0] Loading Cashfree SDK from CDN')
    const script = document.createElement('script')
    script.src = 'https://sdk.cashfree.com/js/cashfree.js'
    script.async = true

    script.onload = () => {
      console.log('[v0] Cashfree SDK script onload fired')
      // Give it a moment to initialize
      setTimeout(() => {
        if (window.Cashfree) {
          console.log('[v0] Cashfree SDK loaded and available')
          setSdkLoaded(true)
        } else {
          console.error('[v0] Cashfree SDK loaded but not available on window')
          setError('Payment gateway failed to initialize. Please refresh.')
        }
      }, 300)
    }

    script.onerror = (err) => {
      console.error('[v0] Failed to load Cashfree SDK:', err)
      setError('Failed to load payment gateway. Please refresh and try again.')
      onError?.('Failed to load payment gateway')
    }

    document.head.appendChild(script)
    console.log('[v0] Cashfree SDK script added to head')

    return () => {
      // Don't remove script on unmount since it might be used again
    }
  }, [sdkLoaded, onError])

  const handlePayment = async () => {
    try {
      console.log('[v0] ===== PAYMENT BUTTON CLICKED =====')
      console.log('[v0] SDK Loaded:', sdkLoaded)
      console.log('[v0] Payment Session ID:', paymentSessionId)
      console.log('[v0] Order ID:', orderId)
      console.log('[v0] Window.Cashfree:', !!window.Cashfree)

      setIsProcessing(true)
      setError(null)

      // Validations
      if (!paymentSessionId) {
        throw new Error('Session ID is missing. Please try again.')
      }

      if (!orderId) {
        throw new Error('Order ID is missing. Please try again.')
      }

      if (!sdkLoaded || !window.Cashfree) {
        throw new Error('Payment gateway is not ready. Please wait and try again.')
      }

      console.log('[v0] All validations passed, creating Cashfree instance')

      // Create Cashfree instance with paymentSessionId (camelCase)
      const cashfreeMode =
        process.env.NEXT_PUBLIC_CASHFREE_ENV === 'production' ? 'production' : 'sandbox'
      const cashfree = new window.Cashfree({
        mode: cashfreeMode,
        sessionToken: paymentSessionId,
      })

      console.log('[v0] Cashfree instance created, calling checkout()')

      // Call checkout - this should open the modal
      const result = await cashfree.checkout()

      console.log('[v0] Cashfree checkout completed with result:', result)

      // Handle the response
      if (result) {
        if (result.error) {
          const errorMsg = typeof result.error === 'string' ? result.error : result.error.message || 'Unknown error'
          throw new Error(`Payment error: ${errorMsg}`)
        }
        if (result.status === 'error') {
          throw new Error(`Payment failed: ${result.message || 'Unknown error'}`)
        }
      }

      console.log('[v0] Payment processed successfully')
      onSuccess?.()
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Payment initialization failed'
      console.error('[v0] ===== PAYMENT ERROR =====')
      console.error('[v0] Error:', errorMessage)
      console.error('[v0] Full error object:', err)
      
      setError(errorMessage)
      onError?.(errorMessage)
      setIsProcessing(false)
    }
  }

  // Error state
  if (error) {
    return (
      <div className="space-y-3">
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 text-sm font-medium">Payment Error</p>
          <p className="text-red-600 text-xs mt-1">{error}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setError(null)
            setIsProcessing(false)
          }}
          className="w-full"
        >
          Try Again
        </Button>
      </div>
    )
  }

  // Loading state
  if (!sdkLoaded) {
    return (
      <Button disabled className="w-full h-12" size="lg">
        <div className="flex items-center gap-2">
          <Spinner className="w-4 h-4" />
          Loading Payment Gateway...
        </div>
      </Button>
    )
  }

  // Ready state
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
          Opening Payment Modal...
        </div>
      ) : (
        'Proceed to Payment'
      )}
    </Button>
  )
}

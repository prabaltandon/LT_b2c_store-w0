'use client'

import { useEffect, useRef, useState } from 'react'
import { Button } from './ui/button'
import { Spinner } from './ui/spinner'

const CASHFREE_V3_SDK_URL = 'https://sdk.cashfree.com/js/v3/cashfree.js'

interface CashfreeCheckoutResult {
  error?: { message?: string } | string
  redirect?: boolean
  paymentDetails?: Record<string, unknown>
  status?: string
  message?: string
}

interface CashfreeInstance {
  checkout: (options: {
    paymentSessionId: string
    redirectTarget?: '_self' | '_modal' | '_blank' | HTMLElement
  }) => Promise<CashfreeCheckoutResult>
}

interface CashfreePaymentProps {
  orderId: string
  paymentSessionId: string
  redirectUrl: string
  mode?: 'sandbox' | 'production'
  onSuccess?: () => void
  onError?: (error: string) => void
}

declare global {
  interface Window {
    Cashfree?: (config: { mode: 'sandbox' | 'production' }) => CashfreeInstance
  }
}

export function CashfreePayment({
  orderId,
  paymentSessionId,
  redirectUrl,
  mode,
  onSuccess,
  onError,
}: CashfreePaymentProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sdkLoaded, setSdkLoaded] = useState(false)
  const [retryCount, setRetryCount] = useState(0)

  const onErrorRef = useRef(onError)
  onErrorRef.current = onError

  // Load Cashfree v3 SDK
  useEffect(() => {
    if (sdkLoaded || typeof window === 'undefined') return

    if (window.Cashfree) {
      setSdkLoaded(true)
      return
    }

    let cancelled = false

    const handleLoaded = () => {
      if (cancelled) return
      if (window.Cashfree) {
        setSdkLoaded(true)
      } else {
        setTimeout(() => {
          if (cancelled) return
          if (window.Cashfree) {
            setSdkLoaded(true)
          } else {
            const msg = 'Payment gateway failed to initialize. Please refresh.'
            setError(msg)
            onErrorRef.current?.(msg)
          }
        }, 150)
      }
    }

    const handleFailed = () => {
      if (cancelled) return
      const msg = 'Failed to load Cashfree v3 payment gateway. Please check your connection and try again.'
      setError(msg)
      onErrorRef.current?.('Failed to load payment gateway')
    }

    // Remove any stale legacy non-v3 script if present
    document.querySelectorAll('script[src*="cashfree"]').forEach((el) => {
      if ((el as HTMLScriptElement).src !== CASHFREE_V3_SDK_URL) {
        el.remove()
      }
    })

    let script = document.querySelector<HTMLScriptElement>(
      `script[src="${CASHFREE_V3_SDK_URL}"]`
    )

    if (!script) {
      script = document.createElement('script')
      script.src = CASHFREE_V3_SDK_URL
      script.async = true
      document.head.appendChild(script)
    }

    script.addEventListener('load', handleLoaded)
    script.addEventListener('error', handleFailed)

    return () => {
      cancelled = true
      script?.removeEventListener('load', handleLoaded)
      script?.removeEventListener('error', handleFailed)
    }
  }, [sdkLoaded, retryCount])

  const handlePayment = async () => {
    try {
      setIsProcessing(true)
      setError(null)

      if (!paymentSessionId) {
        throw new Error('Session ID is missing. Please try again.')
      }

      if (!orderId) {
        throw new Error('Order ID is missing. Please try again.')
      }

      if (!sdkLoaded || !window.Cashfree) {
        throw new Error('Payment gateway is not ready. Please wait and try again.')
      }

      const cashfreeMode: 'sandbox' | 'production' =
        mode ||
        (process.env.NEXT_PUBLIC_CASHFREE_ENV === 'production' ? 'production' : 'sandbox')

      const cashfree = window.Cashfree({ mode: cashfreeMode })

      const result = await cashfree.checkout({
        paymentSessionId,
        redirectTarget: '_modal',
      })

      if (result?.error) {
        const errorMsg =
          typeof result.error === 'string'
            ? result.error
            : result.error.message || 'Unknown error'
        throw new Error(`Payment error: ${errorMsg}`)
      }

      if (result?.status === 'error') {
        throw new Error(`Payment failed: ${result.message || 'Unknown error'}`)
      }

      if (result?.paymentDetails) {
        onSuccess?.()
        return
      }

      if (result?.redirect && redirectUrl) {
        return
      }

      // Modal closed without completion/error: re-enable button so user can retry
      setIsProcessing(false)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Payment initialization failed'
      console.error('[v0] Cashfree payment error:', errorMessage, err)
      setError(errorMessage)
      onErrorRef.current?.(errorMessage)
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
            document.querySelectorAll('script[src*="cashfree"]').forEach((el) => el.remove())
            setError(null)
            setSdkLoaded(false)
            setIsProcessing(false)
            setRetryCount((c) => c + 1)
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

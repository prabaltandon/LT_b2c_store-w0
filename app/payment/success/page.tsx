// Force this route to be dynamic since it requires user authentication and dynamic data
export const dynamic = 'force-dynamic'

import { Suspense } from 'react'
import { Spinner } from '@/components/ui/spinner'
import { PaymentSuccessContent } from '@/components/payment-success-content'

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-6 flex justify-center">
          <Spinner className="w-12 h-12" />
        </div>
        <h1 className="text-2xl font-semibold mb-2">Loading...</h1>
      </div>
    </div>
  )
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <PaymentSuccessContent />
    </Suspense>
  )
}

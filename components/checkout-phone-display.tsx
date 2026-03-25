'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { AlertCircle } from 'lucide-react'

interface CheckoutPhoneDisplayProps {
  value: string | null | undefined
  isLoading?: boolean
}

export function CheckoutPhoneDisplay({
  value,
  isLoading = false,
}: CheckoutPhoneDisplayProps) {
  if (isLoading) {
    return null
  }

  const hasPhoneNumber = value && value.trim() !== ''

  return (
    <div className="p-4 border border-border rounded-lg">
      <h3 className="font-semibold mb-4">Mobile Number</h3>

      {hasPhoneNumber ? (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            {value}
          </p>
          <p className="text-xs text-muted-foreground">
            To update your mobile number, please go to your account settings.
          </p>
          <Link href="/account/settings">
            <Button variant="outline" size="sm">
              Edit in Settings
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3 p-3 bg-amber-500/10 border border-amber-500/30 rounded-md">
          <div className="flex gap-2">
            <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-900 dark:text-amber-200 mb-1">
                Mobile number required
              </p>
              <p className="text-xs text-amber-800 dark:text-amber-300 mb-3">
                Please add a mobile number to your account to proceed with checkout.
              </p>
              <Link href="/account/settings">
                <Button size="sm">
                  Add Mobile Number
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

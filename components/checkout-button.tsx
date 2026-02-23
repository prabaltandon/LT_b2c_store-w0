'use client'

import { useAuth } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { SignInButton } from '@clerk/nextjs'

interface CheckoutButtonProps {
  disabled?: boolean
  className?: string
}

export function CheckoutButton({ disabled = false, className = '' }: CheckoutButtonProps) {
  const { isSignedIn } = useAuth()
  const router = useRouter()

  const handleCheckout = () => {
    if (isSignedIn) {
      router.push('/checkout')
    }
  }

  if (!isSignedIn) {
    return (
      <SignInButton 
        mode="modal"
        signUpForceRedirectUrl="/checkout"
        forceRedirectUrl="/checkout"
      >
        <Button size="lg" className={`w-full h-12 text-base ${className}`}>
          Sign In to Checkout
        </Button>
      </SignInButton>
    )
  }

  return (
    <Button
      onClick={handleCheckout}
      disabled={disabled}
      size="lg"
      className={`w-full h-12 text-base ${className}`}
    >
      Proceed to Checkout
    </Button>
  )
}

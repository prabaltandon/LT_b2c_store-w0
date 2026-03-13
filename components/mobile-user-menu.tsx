'use client'

import { useUser, useClerk } from '@clerk/nextjs'
import { useCart } from '@/contexts/cart-context'
import { Button } from './ui/button'
import Link from 'next/link'
import { useState } from 'react'
import { SignInButton } from '@clerk/nextjs'

export function MobileUserMenu() {
  const { isSignedIn, user } = useUser()
  const { signOut } = useClerk()
  const { syncCartToSanity, clearCart } = useCart()
  const [isSigningOut, setIsSigningOut] = useState(false)

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true)
      console.log('[v0] Starting sign out process, syncing cart...')
      
      // Sync cart to Sanity before signing out
      await syncCartToSanity()
      
      console.log('[v0] Cart synced, clearing local cart and signing out')
      
      // Clear local cart
      clearCart()
      
      // Then sign out
      await signOut({ redirectUrl: '/' })
    } catch (error) {
      console.error('[v0] Error during sign out process:', error)
      // Still proceed with sign out even if cart sync fails
      clearCart()
      await signOut({ redirectUrl: '/' })
    } finally {
      setIsSigningOut(false)
    }
  }

  if (!isSignedIn) {
    return (
      <div className="border-t border-border mt-6 pt-6">
        <SignInButton mode="modal">
          <Button className="w-full">Sign In</Button>
        </SignInButton>
      </div>
    )
  }

  return (
    <div className="border-t border-border mt-6 pt-6">
      {/* User Name Display */}
      {user && (
        <div className="px-4 py-2 mb-4">
          <p className="text-sm font-medium text-foreground">
            {user.firstName ? `Welcome, ${user.firstName}` : user.emailAddresses?.[0]?.emailAddress}
          </p>
          <p className="text-xs text-muted-foreground">{user.emailAddresses?.[0]?.emailAddress}</p>
        </div>
      )}

      {/* Account Links */}
      <div className="space-y-2 mb-4">
        <Link
          href="/account"
          className="block text-sm font-medium py-2 px-4 rounded-lg hover:bg-secondary transition-colors"
        >
          My Account
        </Link>
        <Link
          href="/account/profile"
          className="block text-sm font-medium py-2 px-4 rounded-lg hover:bg-secondary transition-colors"
        >
          Profile
        </Link>
        <Link
          href="/account/addresses"
          className="block text-sm font-medium py-2 px-4 rounded-lg hover:bg-secondary transition-colors"
        >
          Addresses
        </Link>
        <Link
          href="/account/settings"
          className="block text-sm font-medium py-2 px-4 rounded-lg hover:bg-secondary transition-colors"
        >
          Settings
        </Link>
      </div>

      {/* Sign Out Button */}
      <Button
        className="w-full bg-transparent"
        variant="outline"
        onClick={handleSignOut}
        disabled={isSigningOut}
      >
        {isSigningOut ? 'Signing out...' : 'Sign Out'}
      </Button>
    </div>
  )
}

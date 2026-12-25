'use client'

import { useUser, useClerk } from '@clerk/nextjs'
import { useCart } from '@/contexts/cart-context'
import { Button } from './ui/button'
import Link from 'next/link'
import { useState } from 'react'
import { SignInButton } from '@clerk/nextjs'

interface MobileUserMenuProps {
  displaySignOut?: boolean
  onMenuItemClick?: () => void
}

export function MobileUserMenu({ displaySignOut = false, onMenuItemClick }: MobileUserMenuProps) {
  const { isSignedIn, user } = useUser()
  const { signOut } = useClerk()
  const { syncCartToDb, clearCart } = useCart()
  const [isSigningOut, setIsSigningOut] = useState(false)

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true)

      await syncCartToDb()

      clearCart()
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

  // Display mode: User info with clickable username (appears under brand name)
  if (!displaySignOut && isSignedIn) {
    return (
      <Link
        href="/account"
        onClick={onMenuItemClick}
        className="block hover:opacity-80 transition-opacity"
      >
        <p className="text-sm font-medium text-foreground">
          {user?.firstName ? `Welcome, ${user.firstName}` : user?.emailAddresses?.[0]?.emailAddress}
        </p>
        <p className="text-xs text-muted-foreground">{user?.emailAddresses?.[0]?.emailAddress}</p>
      </Link>
    )
  }

  // Display mode: Sign in button (when not signed in and displaySignOut is false)
  if (!displaySignOut && !isSignedIn) {
    return (
      <SignInButton mode="modal">
        <Button className="w-full">Sign In</Button>
      </SignInButton>
    )
  }

  // Display mode: Sign out button (appears at bottom of menu)
  if (displaySignOut) {
    if (!isSignedIn) {
      return (
        <SignInButton mode="modal">
          <Button className="w-full">Sign In</Button>
        </SignInButton>
      )
    }

    return (
      <Button
        className="w-full bg-transparent"
        variant="outline"
        onClick={handleSignOut}
        disabled={isSigningOut}
      >
        {isSigningOut ? 'Signing out...' : 'Sign Out'}
      </Button>
    )
  }

  return null
}

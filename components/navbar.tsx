"use client"

import Link from "next/link"
import { ShoppingBag, Menu, X, Search } from "lucide-react"
import { useState } from "react"
import { SignInButton, useAuth, useClerk, useUser } from "@clerk/nextjs"
import { BrandLogo } from "./brand-logo"
import { UserButton } from "./user-button"
import { SearchBar } from "./search-bar"
import { Button } from "./ui/button"
import { useCart } from "@/contexts/cart-context"

export function Navbar({ brandLogoUrl }: { brandLogoUrl?: string }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const { isSignedIn } = useAuth()
  const { user } = useUser()
  const { signOut } = useClerk()
  const { totalItems, syncCartToSanity } = useCart()

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true)
      console.log('[v0] Starting sign out process, syncing cart...')
      
      // Sync cart to Sanity before signing out
      await syncCartToSanity()
      
      console.log('[v0] Cart synced, proceeding with sign out')
      
      // Then sign out
      await signOut(() => {
        setMobileMenuOpen(false)
      })
    } catch (error) {
      console.error('[v0] Error during sign out process:', error)
      // Still proceed with sign out even if cart sync fails
      await signOut(() => {
        setMobileMenuOpen(false)
      })
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-navbar bg-background/80 backdrop-blur-md border-b border-border/50" data-testid="navbar">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          {/* Left: Hamburger + Logo */}
          <div className="flex items-center gap-2 md:gap-4">
            <button
              className="p-2 hover:bg-secondary rounded-full transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link href="/" className="flex items-center gap-2 hover:opacity-70 transition-opacity">
              <BrandLogo imageUrl={brandLogoUrl} altText="Lagorithreads" />
              <span className="hidden sm:inline text-lg md:text-xl font-serif tracking-tighter">Lagorithreads</span>
            </Link>
          </div>

          {/* Center: Desktop navigation - Visible on md and up */}
          <div className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link
              href="/shop/women"
              className="hover:text-primary transition-colors border-b-2 border-transparent hover:border-primary h-full flex items-center"
            >
              Women
            </Link>
            <Link
              href="/shop/men"
              className="hover:text-primary transition-colors border-b-2 border-transparent hover:border-primary h-full flex items-center"
            >
              Men
            </Link>
            <Link
              href="/shop/kids"
              className="hover:text-primary transition-colors border-b-2 border-transparent hover:border-primary h-full flex items-center"
            >
              Kids
            </Link>
            <Link href="/shop/new" className="hover:opacity-60 transition-opacity h-full flex items-center">
              New Arrivals
            </Link>
          </div>

          {/* Right: Search, Cart, User */}
          <div className="flex items-center gap-2 md:gap-4">
            <SearchBar />
            <Link
              href="/cart"
              className="p-2 hover:bg-secondary rounded-full transition-colors relative"
              aria-label="Shopping bag"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-primary-foreground text-[10px] flex items-center justify-center rounded-full font-semibold">
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
            </Link>
            <div className="flex items-center">
              <UserButton />
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile menu drawer - slides in from left */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-mobile-menu-backdrop">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          {/* Slide-in menu from left */}
          <div className="absolute inset-y-0 left-0 w-64 bg-background border-r border-border shadow-lg z-mobile-menu overflow-y-auto">
            {/* Mobile Menu Branding */}
            <div className="px-4 py-6 border-b border-border">
              <Link
                href="/"
                className="flex items-center gap-3 hover:opacity-70 transition-opacity"
                onClick={() => setMobileMenuOpen(false)}
              >
                <BrandLogo imageUrl={brandLogoUrl} altText="Lagorithreads" />
                <span className="text-lg font-serif tracking-tighter">Lagorithreads</span>
              </Link>
              {/* User Name Display */}
              {isSignedIn && user && (
                <Link
                  href="/account"
                  className="text-sm text-muted-foreground mt-3 hover:text-foreground transition-colors cursor-pointer"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {user.firstName ? `Welcome, ${user.firstName}` : user.emailAddresses?.[0]?.emailAddress}
                </Link>
              )}
            </div>

            <div className="pt-6 px-4 flex flex-col gap-1">
              <Link
                href="/shop/women"
                className="text-lg font-medium hover:opacity-60 transition-opacity py-3 px-4 rounded-lg hover:bg-secondary"
                onClick={() => setMobileMenuOpen(false)}
              >
                Women
              </Link>
              <Link
                href="/shop/men"
                className="text-lg font-medium hover:opacity-60 transition-opacity py-3 px-4 rounded-lg hover:bg-secondary"
                onClick={() => setMobileMenuOpen(false)}
              >
                Men
              </Link>
              <Link
                href="/shop/kids"
                className="text-lg font-medium hover:opacity-60 transition-opacity py-3 px-4 rounded-lg hover:bg-secondary"
                onClick={() => setMobileMenuOpen(false)}
              >
                Kids
              </Link>
              <Link
                href="/shop/new"
                className="text-lg font-medium hover:opacity-60 transition-opacity py-3 px-4 rounded-lg hover:bg-secondary"
                onClick={() => setMobileMenuOpen(false)}
              >
                New Arrivals
              </Link>
              <div className="border-t border-border mt-4 pt-4">
                <Link
                  href="/#our-philosophy"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors py-3 px-4 block rounded-lg hover:bg-secondary"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  About Us
                </Link>
              </div>

              {/* Sign In/Sign Out Section */}
              <div className="border-t border-border mt-6 pt-6">
                {isSignedIn ? (
                  <Button
                    className="w-full bg-transparent"
                    variant="outline"
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                  >
                    {isSigningOut ? 'Signing out...' : 'Sign Out'}
                  </Button>
                ) : (
                  <SignInButton mode="modal">
                    <Button className="w-full" onClick={() => setMobileMenuOpen(false)}>
                      Sign In
                    </Button>
                  </SignInButton>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

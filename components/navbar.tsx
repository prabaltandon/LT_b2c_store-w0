"use client"

import type React from "react"

import Link from "next/link"
import { ShoppingBag, Search, Menu, X } from "lucide-react"
import { useState, useCallback } from "react"

export function Navbar({ brandLogoUrl }: { brandLogoUrl?: string }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogoClick = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    window.scrollTo({ top: 0, behavior: "smooth" })
  }, [])

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-navbar bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <button
              onClick={handleLogoClick}
              className="text-xl md:text-2xl font-serif tracking-tighter hover:opacity-70 transition-opacity cursor-pointer"
            >
              Lagorithreads
            </button>
            {/* Desktop navigation with better breakpoint */}
            <div className="hidden lg:flex items-center gap-6 text-sm font-medium">
              <Link
                href="/shop/women"
                className="hover:text-primary transition-colors border-b-2 border-transparent hover:border-primary pb-1"
              >
                Women
              </Link>
              <Link
                href="/shop/men"
                className="hover:text-primary transition-colors border-b-2 border-transparent hover:border-primary pb-1"
              >
                Men
              </Link>
              <Link
                href="/shop/kids"
                className="hover:text-primary transition-colors border-b-2 border-transparent hover:border-primary pb-1"
              >
                Kids
              </Link>
              <Link href="/shop/new" className="hover:opacity-60 transition-opacity">
                New Arrivals
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <button className="p-2 hover:bg-secondary rounded-full transition-colors" aria-label="Search">
              <Search className="w-5 h-5" />
            </button>
            <button
              className="p-2 hover:bg-secondary rounded-full transition-colors relative"
              aria-label="Shopping bag"
            >
            <button
              className="p-2 hover:bg-secondary rounded-full transition-colors relative"
              aria-label="Shopping bag"
            >
              <ShoppingBag className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-primary-foreground text-[10px] flex items-center justify-center rounded-full">
                0
              </span>
            </button>
            {/* Mobile menu button with toggle state */}
            <button
            {/* Mobile menu button with toggle state */}
            <button
              className="lg:hidden p-2 hover:bg-secondary rounded-full transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu drawer */}
      {/* Mobile menu drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <div className="absolute top-16 left-0 right-0 bg-background border-b border-border shadow-lg">
            <nav className="container mx-auto px-4 py-6 flex flex-col gap-4">
              <Link
                href="/shop/women"
              <Link
                href="/shop/women"
                className="text-lg font-medium hover:opacity-60 transition-opacity py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Women
              </Link>
              <Link
                href="/shop/men"
              <Link
                href="/shop/men"
                className="text-lg font-medium hover:opacity-60 transition-opacity py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Men
              </Link>
              <Link
                href="/shop/kids"
                className="text-lg font-medium hover:opacity-60 transition-opacity py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Kids
              </Link>
              <Link
                href="/shop/new"
                className="text-lg font-medium hover:opacity-60 transition-opacity py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                New Arrivals
              </Link>
              <div className="border-t border-border pt-4 mt-2">
                <Link
                  href="/sustainability"
                <Link
                  href="/sustainability"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors py-2 block"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Sustainability
                </Link>
                <Link
                  href="/about"
                <Link
                  href="/about"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors py-2 block"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  About Us
                </Link>
              </div>
            </nav>
          </div>
        </div>
      )}
    </>
  )
}

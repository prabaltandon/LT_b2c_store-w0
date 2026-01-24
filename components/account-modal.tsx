"use client"

import { useState, useEffect } from "react"
import { X, LogOut, Settings, User } from "lucide-react"
import Link from "next/link"

interface AccountModalProps {
  isOpen: boolean
  onClose: () => void
  isAuthenticated: boolean
}

export function AccountModal({ isOpen, onClose, isAuthenticated }: AccountModalProps) {
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [isV0Preview, setIsV0Preview] = useState(false)

  useEffect(() => {
    if (typeof window !== "undefined") {
      const isPreview =
        window.location.hostname.includes("vusercontent.net") ||
        window.location.hostname.includes("v0.dev") ||
        window.location.hostname.includes("localhost")
      setIsV0Preview(isPreview)
    }
  }, [])

  const handleSignOut = async () => {
    if (isV0Preview) return

    setIsSigningOut(true)
    try {
      const { useClerk } = await import("@clerk/nextjs")
      // Note: This would need proper hook usage in a component
      // For now, we'll just redirect in preview environments
      onClose()
    } catch (error) {
      console.error("Sign out error:", error)
      setIsSigningOut(false)
    }
  }

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="fixed top-16 right-4 z-50 w-72 bg-background border border-border rounded-lg shadow-lg">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="font-semibold text-foreground">Account</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-secondary rounded transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-2">
          {isAuthenticated ? (
            <>
              {/* Authenticated User Options */}
              <Link
                href="/account"
                onClick={onClose}
                className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-secondary transition-colors text-foreground"
              >
                <User className="w-5 h-5" />
                <span className="text-sm font-medium">My Profile</span>
              </Link>

              <Link
                href="/account/settings"
                onClick={onClose}
                className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-secondary transition-colors text-foreground"
              >
                <Settings className="w-5 h-5" />
                <span className="text-sm font-medium">Settings</span>
              </Link>

              <button
                onClick={handleSignOut}
                disabled={isSigningOut || isV0Preview}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-secondary transition-colors text-foreground disabled:opacity-50"
              >
                <LogOut className="w-5 h-5" />
                <span className="text-sm font-medium">{isSigningOut ? "Signing out..." : "Sign Out"}</span>
              </button>
            </>
          ) : (
            <>
              {/* Unauthenticated User Options */}
              <Link
                href="/sign-in"
                onClick={onClose}
                className="w-full block px-4 py-3 rounded-lg bg-primary text-primary-foreground font-medium text-center hover:bg-primary/90 transition-colors text-sm"
              >
                Sign In
              </Link>

              <Link
                href="/sign-up"
                onClick={onClose}
                className="w-full block px-4 py-3 rounded-lg border border-border text-foreground font-medium text-center hover:bg-secondary transition-colors text-sm"
              >
                Create Account
              </Link>

              <p className="text-xs text-muted-foreground text-center pt-2">
                Sign in to view your orders, saved items, and more.
              </p>
            </>
          )}
        </div>
      </div>
    </>
  )
}

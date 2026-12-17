'use client'

import { useEffect, useRef } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'

/**
 * Client-side user sync boundary
 * Ensures authenticated Clerk users are persisted in Supabase `users`.
 */
export function UserSyncBoundary() {
  const { userId, isLoaded } = useAuth()
  const { user } = useUser()
  const clerkUserId = user?.id
  const attemptedUserIdRef = useRef<string | null>(null)

  useEffect(() => {
    if (!isLoaded || !userId || !clerkUserId) {
      if (!userId) attemptedUserIdRef.current = null
      return
    }

    if (attemptedUserIdRef.current === userId) {
      return
    }

    attemptedUserIdRef.current = userId
    let cancelled = false

    const syncUser = async () => {
      try {
        const response = await fetch('/api/user/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        })

        const rawText = await response.text()
        let parsedBody: Record<string, unknown> | null = null
        try {
          parsedBody = rawText ? JSON.parse(rawText) : null
        } catch {
          parsedBody = null
        }

        if (!response.ok && !cancelled) {
          console.error('[SYNC] Sync failed:', {
            status: response.status,
            error: parsedBody?.error || rawText || response.statusText || 'Unknown error',
            details: parsedBody?.details,
          })
        }
      } catch (error) {
        if (!cancelled) {
          console.error('[SYNC] Error syncing user:', error)
        }
      }
    }

    syncUser()

    return () => {
      cancelled = true
    }
  }, [isLoaded, userId, clerkUserId])

  return null
}

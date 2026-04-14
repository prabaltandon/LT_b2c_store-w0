'use client'

import { useEffect } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'

/**
 * Client-side user sync boundary
 * Syncs authenticated users with CMS without blocking static generation
 * This component only runs in the browser, never at build time
 */
export function UserSyncBoundary() {
  const { userId } = useAuth()
  const { user } = useUser()

  useEffect(() => {
    if (!userId || !user) {
      return
    }

    const syncUser = async () => {
      try {
        console.log('[v0] [SYNC] Syncing user via API - clerkId:', userId)

        const response = await fetch('/api/user/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        })

        if (response.ok) {
          console.log('[v0] [SYNC] User synced successfully')
        } else {
          const error = await response.json()
          console.error('[v0] [SYNC] Sync failed:', error)
        }
      } catch (error) {
        console.error('[v0] [SYNC] Error syncing user:', error)
      }
    }

    // Sync user once when component mounts
    syncUser()
  }, [userId, user])

  // This component doesn't render anything - it just handles sync
  return null
}

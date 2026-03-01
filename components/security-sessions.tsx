'use client'

import { useAuth } from '@clerk/nextjs'
import { Button } from '@/components/ui/button'
import { Smartphone, Laptop, Globe, LogOut, Calendar } from 'lucide-react'
import { useEffect, useState } from 'react'

interface Session {
  id: string
  userId: string
  deviceName: string
  lastActiveAt: string | Date
  status: string
  ipAddress?: string
  userAgent?: string
}

export function SecuritySessions() {
  const { userId, isLoaded } = useAuth()
  const [sessions, setSessions] = useState<Session[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isLoaded || !userId) {
      setIsLoading(false)
      return
    }

    const fetchSessions = async () => {
      try {
        const response = await fetch('/api/user/sessions')
        if (!response.ok) {
          throw new Error('Failed to fetch sessions')
        }
        const data = await response.json()
        console.log('[v0] Sessions fetched:', data)
        setSessions(data.sessions || [])
        setError(null)
      } catch (err) {
        console.error('[v0] Error fetching sessions:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch sessions')
        setSessions([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchSessions()
  }, [userId, isLoaded])

  const getDeviceIcon = (deviceName: string) => {
    if (!deviceName) return <Globe className="w-5 h-5" />
    const name = deviceName.toLowerCase()
    if (name.includes('mobile') || name.includes('phone')) {
      return <Smartphone className="w-5 h-5" />
    }
    return <Laptop className="w-5 h-5" />
  }

  const formatDate = (dateString: string | Date) => {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return 'Unknown'
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h3 className="font-semibold">Active Sessions</h3>
        <div className="space-y-3">
          {[1, 2].map(i => (
            <div key={i} className="h-24 bg-muted rounded animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h3 className="font-semibold">Active Sessions</h3>
        <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
          <p className="text-sm text-destructive">Failed to load sessions</p>
          <p className="text-xs text-muted-foreground mt-1">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-semibold mb-2">Active Sessions</h3>
        <p className="text-sm text-muted-foreground">Manage your active sessions and sign out of other devices</p>
      </div>

      {sessions.length === 0 ? (
        <div className="p-4 border border-border rounded-lg text-center">
          <p className="text-sm text-muted-foreground">No active sessions found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => (
            <div key={session.id} className="p-4 border border-border rounded-lg hover:bg-secondary/30 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <div className="p-2 bg-secondary rounded-lg">
                    {getDeviceIcon(session.deviceName)}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm">{session.deviceName}</div>
                    <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      <span>Last active: {formatDate(session.lastActiveAt)}</span>
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  disabled
                  className="text-muted-foreground"
                  title="Sign out functionality coming soon"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="p-4 bg-secondary/50 border border-border rounded-lg">
        <p className="text-xs text-muted-foreground">
          Your active sessions are listed above. You're currently using the device showing this page.
        </p>
      </div>
    </div>
  )
}

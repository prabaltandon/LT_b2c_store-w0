'use client'

import { useSessionList } from '@clerk/nextjs'
import { Button } from '@/components/ui/button'
import { Smartphone, Laptop, Globe, LogOut, Calendar, MapPin } from 'lucide-react'
import { useState, useEffect } from 'react'

export function SecuritySessions() {
  const { data: sessions, isLoading, error } = useSessionList()
  const [revokedSessions, setRevokedSessions] = useState<Set<string>>(new Set())
  const [debugInfo, setDebugInfo] = useState<string>('')

  useEffect(() => {
    if (sessions) {
      console.log('[v0] Sessions data:', sessions)
      setDebugInfo(`Total sessions: ${sessions.length}, Active: ${sessions.filter(s => s.status === 'active').length}`)
    }
  }, [sessions])

  const handleRevokeSession = async (sessionId: string) => {
    try {
      const session = sessions?.find(s => s.id === sessionId)
      if (session) {
        await session.revoke()
        setRevokedSessions(prev => new Set(prev).add(sessionId))
      }
    } catch (err) {
      console.error('[v0] Error revoking session:', err)
    }
  }

  const getDeviceIcon = (userAgent: string | null) => {
    if (!userAgent) return <Globe className="w-5 h-5" />
    const ua = userAgent.toLowerCase()
    if (ua.includes('mobile') || ua.includes('android') || ua.includes('iphone')) {
      return <Smartphone className="w-5 h-5" />
    }
    return <Laptop className="w-5 h-5" />
  }

  const formatDate = (date: Date | null) => {
    if (!date) return 'Unknown'
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h3 className="font-semibold">Active Sessions</h3>
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-24 bg-secondary rounded animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    console.error('[v0] Session list error:', error)
    return (
      <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-md">
        <p className="text-sm text-destructive">Failed to load active sessions</p>
        <p className="text-xs text-muted-foreground mt-2">{String(error)}</p>
      </div>
    )
  }

  const activeSessions = (sessions || []).filter(s => s.status === 'active' && !revokedSessions.has(s.id))

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-semibold mb-2">Active Sessions</h3>
        <p className="text-sm text-muted-foreground">Manage your active sessions and sign out of other devices</p>
      </div>

      {activeSessions.length === 0 ? (
        <div className="p-4 border border-border rounded-lg text-center">
          <p className="text-sm text-muted-foreground">No active sessions</p>
          {debugInfo && <p className="text-xs text-muted-foreground mt-2">{debugInfo}</p>}
        </div>
      ) : (
        <div className="space-y-3">
          {activeSessions.map((session) => (
            <div key={session.id} className="p-4 border border-border rounded-lg hover:bg-secondary/50 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <div className="p-2 bg-secondary rounded-lg mt-0.5">
                    {getDeviceIcon(session.latestActivity?.userAgent)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">
                      {session.latestActivity?.userAgent?.includes('Mobile') ? 'Mobile Device' : 'Desktop Browser'}
                    </div>
                    <div className="flex flex-col gap-1 mt-2 text-xs text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3 h-3" />
                        <span>Last active: {formatDate(session.latestActivity?.createdAt)}</span>
                      </div>
                      {session.latestActivity?.ipAddress && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3 h-3" />
                          <span>IP: {session.latestActivity.ipAddress}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleRevokeSession(session.id)}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="p-4 bg-secondary/50 border border-border rounded-lg">
        <p className="text-xs text-muted-foreground">
          Signing out from a session will immediately log you out from that device. You can sign back in anytime with your credentials.
        </p>
      </div>
    </div>
  )
}

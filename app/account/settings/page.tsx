'use client'

import Link from 'next/link'
import { useAuth, useUser } from '@clerk/nextjs'
import { useEffect, useState } from 'react'
import { ProfileCard } from '@/components/profile-card'
import { PhoneNumberInput } from '@/components/phone-number-input'
import { SecuritySessions } from '@/components/security-sessions'
import { ArrowLeft } from 'lucide-react'

export default function AccountSettingsPage() {
  const { isSignedIn, isLoaded } = useAuth()
  const { user, isLoaded: userLoaded } = useUser()
  const [isLoading, setIsLoading] = useState(true)
  const [success, setSuccess] = useState<string | null>(null)
  const [phoneNumber, setPhoneNumber] = useState<string | null>(null)

  useEffect(() => {
    if (isLoaded && userLoaded) {
      setIsLoading(false)
      // Fetch phone number from Sanity API
      const fetchPhone = async () => {
        try {
          const res = await fetch('/api/user/phone')
          if (res.ok) {
            const data = await res.json()
            console.log('[v0] Fetched phone from API:', data.phone)
            // Set phone number regardless of whether it's empty or not
            // This allows the component to render for adding a new phone number
            setPhoneNumber(data.phone || '')
          }
        } catch (err) {
          console.error('[v0] Error fetching phone:', err)
          // Set empty string so component still renders
          setPhoneNumber('')
        }
      }
      fetchPhone()
    }
  }, [isLoaded, userLoaded])

  const handleProfileSave = async (firstName: string, lastName: string, imageUrl: string | null) => {
    try {
      if (!user) return

      const updates: any = {
        firstName,
        lastName,
      }

      // Only update image if it changed
      if (imageUrl !== user.imageUrl) {
        updates.imageUrl = imageUrl
      }

      await user.update(updates)
      setSuccess('Profile updated successfully!')
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to update profile')
    }
  }

  const handlePhoneUpdate = async (phoneNumber: string) => {
    // Guard: Don't save empty phone numbers
    if (!phoneNumber || phoneNumber.trim() === '') {
      console.log('[v0] Skipping phone update with empty value')
      throw new Error('Phone number cannot be empty')
    }

    try {
      const response = await fetch('/api/user/phone', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phoneNumber }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update phone number')
      }

      const data = await response.json()
      console.log('[v0] Phone updated successfully:', data)
      
      // Update local state with the saved phone
      setPhoneNumber(data.phone)
      
      setSuccess('Phone number updated successfully!')
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      console.error('[v0] Phone update error:', err)
      throw err instanceof Error ? err : new Error('Failed to update phone number')
    }
  }

  if (!isLoaded || isLoading) {
    return (
      <div className="min-h-screen bg-background pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="animate-pulse">
            <div className="h-8 bg-muted rounded w-1/3 mb-8"></div>
            <div className="h-64 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!isSignedIn || !user) {
    return (
      <div className="min-h-screen bg-background pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <p>Please sign in to access settings.</p>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-background pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <Link href="/account" className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Account
        </Link>

        {/* Title */}
        <h1 className="text-3xl font-bold mb-2">Settings</h1>
        <p className="text-muted-foreground mb-8">Manage your profile and account settings</p>

        {/* Success Message */}
        {success && (
          <div className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
            <p className="text-sm text-green-700 dark:text-green-400">{success}</p>
          </div>
        )}

        {/* Settings Cards */}
        <div className="space-y-4">
          {/* Profile Card */}
          <ProfileCard
            onSave={handleProfileSave}
            isLoading={isLoading}
          />

          {/* Mobile Number Section - Standalone */}
          {phoneNumber !== null && (
            <div className="border border-border rounded-lg p-6 bg-card">
              <h3 className="font-semibold mb-4">Contact Information</h3>
              <PhoneNumberInput
                value={phoneNumber}
                onSave={handlePhoneUpdate}
                isLoading={isLoading}
              />
            </div>
          )}

          {/* Security Section */}
          <div className="border-t pt-6 mt-6">
            <SecuritySessions />
          </div>
        </div>
      </div>
    </main>
  )
}

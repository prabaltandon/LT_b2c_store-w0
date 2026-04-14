'use client'

import { useEffect, useState } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Mail, Phone, MapPin, Edit2 } from 'lucide-react'

interface Address {
  _key?: string
  label: string
  street: string
  city: string
  state: string
  postalCode: string
  country: string
  isDefault?: boolean
}

interface UserData {
  _id?: string
  clerkId?: string
  email?: string
  firstName?: string
  lastName?: string
  fullName?: string
  imageUrl?: string
  phone?: string
  addresses?: Address[]
}

export default function ProfilePage() {
  const { isSignedIn, userId } = useAuth()
  const { user } = useUser()
  const router = useRouter()
  const [userData, setUserData] = useState<UserData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [editingPhone, setEditingPhone] = useState(false)
  const [phoneNumber, setPhoneNumber] = useState('')
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncMessage, setSyncMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Fetch user data from CMS
  useEffect(() => {
    if (!isSignedIn || !userId) {
      router.push('/sign-in')
      return
    }

    const fetchUserData = async () => {
      try {
        console.log('[v0] [PROFILE-PAGE] Fetching user profile for userId:', userId)
        const response = await fetch(`/api/user/profile?clerkId=${userId}`)
        
        console.log('[v0] [PROFILE-PAGE] Profile API response status:', response.status)
        
        if (response.ok) {
          const data = await response.json()
          console.log('[v0] [PROFILE-PAGE] Profile data fetched:', {
            found: !!data,
            _id: data._id,
            clerkId: data.clerkId,
            email: data.email,
            phone: data.phone || '(not set)',
            addressesCount: data.addresses?.length || 0,
          })
          
          setUserData(data)
          
          // Extract phone number, removing country code for display
          const phoneValue = data.phone?.replace('+91', '') || ''
          console.log('[v0] [PROFILE-PAGE] Phone set to:', phoneValue || '(empty)')
          setPhoneNumber(phoneValue)
        } else {
          const errorData = await response.text()
          console.error('[v0] [PROFILE-PAGE] Profile API failed:', response.status, errorData)
        }
      } catch (error) {
        console.error('[v0] [PROFILE-PAGE] Error fetching user data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchUserData()
  }, [isSignedIn, userId, router])

  const handlePhoneUpdate = async () => {
    const cleanPhone = phoneNumber.replace(/\D/g, '')

    console.log('[v0] [PROFILE-PAGE] Updating phone:', { originalInput: phoneNumber, cleanedPhone: cleanPhone })

    if (cleanPhone.length < 10) {
      alert('Please enter a valid 10-digit mobile number')
      return
    }

    if (cleanPhone.length > 10) {
      alert('Mobile number should not exceed 10 digits')
      return
    }

    try {
      const phoneWithCountryCode = `+91${cleanPhone}`
      console.log('[v0] [PROFILE-PAGE] Sending phone to API:', phoneWithCountryCode)

      const response = await fetch('/api/user/phone', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phoneWithCountryCode }),
      })

      console.log('[v0] [PROFILE-PAGE] Phone update API response status:', response.status)

      if (response.ok) {
        const result = await response.json()
        console.log('[v0] [PROFILE-PAGE] Phone updated successfully:', result)
        
        setEditingPhone(false)
        setUserData((prev) => (prev ? { ...prev, phone: phoneWithCountryCode } : null))
      } else {
        const error = await response.json()
        console.error('[v0] [PROFILE-PAGE] Phone update failed:', error)
        alert(error.error || 'Failed to update phone number')
      }
    } catch (error) {
      console.error('[v0] [PROFILE-PAGE] Error updating phone:', error)
      alert('Failed to update phone number')
    }
  }

  const handleSyncUser = async () => {
    try {
      setIsSyncing(true)
      setSyncMessage(null)
      
      console.log('[v0] [PROFILE-PAGE] Starting user sync...')
      const response = await fetch('/api/user/sync', {
        method: 'POST',
      })

      console.log('[v0] [PROFILE-PAGE] Sync API response status:', response.status)
      
      if (response.ok) {
        const data = await response.json()
        console.log('[v0] [PROFILE-PAGE] Sync successful:', data)
        setSyncMessage({
          type: 'success',
          text: 'Profile synced successfully! Your data is now available in your account.',
        })
        
        // Refresh user data after sync
        console.log('[v0] [PROFILE-PAGE] Refreshing user profile after sync')
        const profileResponse = await fetch(`/api/user/profile?clerkId=${userId}`)
        if (profileResponse.ok) {
          const profileData = await profileResponse.json()
          console.log('[v0] [PROFILE-PAGE] Updated profile data:', {
            _id: profileData._id,
            phone: profileData.phone,
            addressesCount: profileData.addresses?.length || 0,
          })
          
          setUserData(profileData)
          setPhoneNumber(profileData.phone?.replace('+91', '') || '')
        }
      } else {
        const error = await response.json()
        console.error('[v0] [PROFILE-PAGE] Sync error:', error)
        setSyncMessage({
          type: 'error',
          text: error.error || 'Failed to sync profile. Please try again.',
        })
      }
    } catch (error) {
      console.error('[v0] [PROFILE-PAGE] Error during sync:', error)
      setSyncMessage({
        type: 'error',
        text: 'An error occurred while syncing. Please try again.',
      })
    } finally {
      setIsSyncing(false)
    }
  }

  if (isLoading) {
    return (
      <main className="min-h-screen pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading profile...</p>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Back Button */}
        <Link href="/account" className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to Account
        </Link>

        {/* Profile Header */}
        <div className="bg-secondary/30 rounded-lg p-6 mb-8">
          <div className="flex items-center gap-4 mb-6">
            {user?.imageUrl ? (
              <img
                src={user.imageUrl}
                alt={user.fullName || 'Profile'}
                className="w-16 h-16 rounded-full object-cover"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-2xl font-semibold">{user?.firstName?.charAt(0)}</span>
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold">{user?.fullName || 'User'}</h1>
              <p className="text-muted-foreground">{user?.emailAddresses?.[0]?.emailAddress}</p>
            </div>
          </div>
        </div>

        {/* Sync Message */}
        {syncMessage && (
          <div
            className={`mb-6 p-4 rounded-lg border ${
              syncMessage.type === 'success'
                ? 'bg-green-50 border-green-200 text-green-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {syncMessage.text}
          </div>
        )}

        {/* Sync Button - Show if user data not yet synced */}
        {!userData && (
          <div className="mb-8 p-6 border-2 border-dashed border-primary/30 rounded-lg bg-primary/5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold mb-2">Sync Your Profile</h3>
                <p className="text-sm text-muted-foreground">
                  Click the button below to sync your profile data and enable features like saving addresses and phone numbers.
                </p>
              </div>
              <Button 
                onClick={handleSyncUser} 
                disabled={isSyncing}
                className="ml-4 whitespace-nowrap"
              >
                {isSyncing ? 'Syncing...' : 'Sync Profile'}
              </Button>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-8">
          {/* Left Sidebar - Contact Info */}
          <div className="md:col-span-1 space-y-4">
            {/* Email */}
            <div className="border border-border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Mail className="w-4 h-4 text-primary" />
                <h3 className="font-semibold text-sm">Email</h3>
              </div>
              <p className="text-sm text-muted-foreground break-all">{user?.emailAddresses?.[0]?.emailAddress}</p>
            </div>

            {/* Mobile Number */}
            <div className="border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-primary" />
                  <h3 className="font-semibold text-sm">Mobile Number</h3>
                </div>
                {!editingPhone && (
                  <button
                    onClick={() => setEditingPhone(true)}
                    className="text-xs text-primary hover:underline"
                  >
                    Edit
                  </button>
                )}
              </div>

              {editingPhone ? (
                <div className="space-y-3">
                  <div className="flex items-center border border-border rounded-md overflow-hidden">
                    <span className="bg-secondary px-3 py-2 font-medium text-sm whitespace-nowrap">+91</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={phoneNumber}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, '')
                        setPhoneNumber(digits.slice(0, 10))
                      }}
                      placeholder="98765 43210"
                      maxLength="10"
                      className="flex-1 px-3 py-2 text-sm outline-none bg-background"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={handlePhoneUpdate} size="sm" className="flex-1">
                      Save
                    </Button>
                    <Button
                      onClick={() => {
                        setEditingPhone(false)
                        const stored = userData?.phone || ''
                        const digits = stored.replace(/\D/g, '')
                        setPhoneNumber(digits)
                      }}
                      variant="outline"
                      size="sm"
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {userData?.phone || 'No phone number added yet'}
                </p>
              )}
            </div>
          </div>

          {/* Right Content - Addresses */}
          <div className="md:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Saved Addresses
              </h2>
              <Link href="/account/addresses">
                <Button size="sm" variant="outline">
                  Manage Addresses
                </Button>
              </Link>
            </div>

            {userData?.addresses && userData.addresses.length > 0 ? (
              <div className="space-y-3">
                {userData.addresses.map((address, index) => (
                  <div
                    key={address._key || index}
                    className="border border-border rounded-lg p-4 hover:bg-secondary/20 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{address.label}</h3>
                        {address.isDefault && (
                          <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                            Default
                          </span>
                        )}
                      </div>
                      <Link href={`/account/addresses?edit=${address._key}`}>
                        <button className="text-primary hover:underline flex items-center gap-1 text-sm">
                          <Edit2 className="w-3 h-3" />
                          Edit
                        </button>
                      </Link>
                    </div>
                    <p className="text-sm text-muted-foreground">{address.street}</p>
                    <p className="text-sm text-muted-foreground">
                      {address.city}, {address.state} {address.postalCode}
                    </p>
                    <p className="text-sm text-muted-foreground">{address.country}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border border-dashed border-border rounded-lg p-8 text-center">
                <MapPin className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground mb-4">No saved addresses yet</p>
                <Link href="/account/addresses">
                  <Button size="sm">Add Address</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}

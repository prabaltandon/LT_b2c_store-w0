'use client'

import { useState, useRef } from 'react'
import { useUser } from '@clerk/nextjs'
import { Button } from '@/components/ui/button'
import { PhoneNumberInput } from '@/components/phone-number-input'
import { SecuritySessions } from '@/components/security-sessions'
import { ArrowLeft, Camera, X } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

interface EditFormData {
  firstName: string
  lastName: string
  imageFile: File | null
  imagePreview: string | null
}

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10 MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export default function AccountSettingsPage() {
  const { user, isLoaded } = useUser()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [formData, setFormData] = useState<EditFormData>({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    imageFile: null,
    imagePreview: user?.imageUrl || null,
  })

  if (!isLoaded) {
    return (
      <main className="min-h-screen pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-secondary rounded w-1/3"></div>
            <div className="h-40 bg-secondary rounded"></div>
          </div>
        </div>
      </main>
    )
  }

  if (!user) {
    return null
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null)
    const file = e.target.files?.[0]

    if (!file) return

    // Validate file type
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setError('Please upload a valid image file (JPEG, PNG, or WebP)')
      return
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      setError(`File size must not exceed ${MAX_FILE_SIZE / (1024 * 1024)} MB`)
      return
    }

    // Create preview
    const reader = new FileReader()
    reader.onloadend = () => {
      setFormData({
        ...formData,
        imageFile: file,
        imagePreview: reader.result as string,
      })
    }
    reader.readAsDataURL(file)
  }

  const handleRemoveImage = () => {
    setFormData({
      ...formData,
      imageFile: null,
      imagePreview: null,
    })
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSave = async () => {
    setError(null)
    setSuccess(null)
    setIsSaving(true)

    try {
      const updateData: any = {}

      if (formData.firstName !== user.firstName) {
        updateData.firstName = formData.firstName
      }

      if (formData.lastName !== user.lastName) {
        updateData.lastName = formData.lastName
      }

      if (formData.imageFile) {
        // Convert image to base64 for Clerk API
        const reader = new FileReader()
        reader.onloadend = async () => {
          updateData.profileImage = reader.result

          if (Object.keys(updateData).length === 0) {
            setSuccess('No changes made')
            setIsEditing(false)
            setIsSaving(false)
            return
          }

          try {
            await user.update(updateData)
            setSuccess('Profile updated successfully!')
            setIsEditing(false)
            // Reset form with new values
            setFormData({
              firstName: user.firstName || '',
              lastName: user.lastName || '',
              imageFile: null,
              imagePreview: user.imageUrl || null,
            })
          } catch (err: any) {
            setError(err.message || 'Failed to update profile')
          } finally {
            setIsSaving(false)
          }
        }
        reader.readAsDataURL(formData.imageFile)
      } else {
        // Update without image if no image file is selected
        if (Object.keys(updateData).length === 0) {
          setSuccess('No changes made')
          setIsEditing(false)
          setIsSaving(false)
          return
        }

        try {
          await user.update(updateData)
          setSuccess('Profile updated successfully!')
          setIsEditing(false)
          // Reset form with new values
          setFormData({
            firstName: user.firstName || '',
            lastName: user.lastName || '',
            imageFile: null,
            imagePreview: user.imageUrl || null,
          })
        } catch (err: any) {
          setError(err.message || 'Failed to update profile')
        } finally {
          setIsSaving(false)
        }
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred')
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setIsEditing(false)
    setError(null)
    setFormData({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      imageFile: null,
      imagePreview: user.imageUrl || null,
    })
  }

  const handlePhoneUpdate = async (phoneNumber: string) => {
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

      setSuccess('Phone number updated successfully!')
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to update phone number')
    }
  }

  return (
    <main className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-2xl">
        {/* Back Link */}
        <Link
          href="/account"
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Account
        </Link>

        {/* Page Title */}
        <h1 className="text-2xl font-bold mb-8">Account Settings</h1>

        {/* Messages */}
        {error && (
          <div className="mb-4 p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-4 p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
            <p className="text-sm text-green-600">{success}</p>
          </div>
        )}

        {/* Profile Card */}
        <div className="bg-secondary/30 rounded-lg p-8 space-y-6">
          {/* Profile Image Section */}
          <div className="flex flex-col items-center">
            <div className="relative mb-4">
              {formData.imagePreview ? (
                <div className="relative w-32 h-32">
                  <Image
                    src={formData.imagePreview}
                    alt="Profile preview"
                    fill
                    className="object-cover rounded-full"
                  />
                </div>
              ) : (
                <div className="w-32 h-32 rounded-full bg-primary/10 flex items-center justify-center">
                  <Camera className="w-16 h-16 text-primary/50" />
                </div>
              )}

              {isEditing && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 bg-primary text-primary-foreground p-2 rounded-full hover:bg-primary/90 transition-colors shadow-lg"
                  aria-label="Change profile picture"
                >
                  <Camera className="w-4 h-4" />
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />

            {isEditing && formData.imagePreview && (
              <button
                onClick={handleRemoveImage}
                className="text-sm text-destructive hover:underline"
              >
                Remove Image
              </button>
            )}

            <p className="text-xs text-muted-foreground mt-2 text-center">
              Recommended: 1:1 aspect ratio, max 10 MB
            </p>
          </div>

          {/* Profile Information */}
          <div className="space-y-4 border-t pt-6">
            {/* Email (Read-only) */}
            <div>
              <label className="text-sm font-medium">Email</label>
              <p className="mt-1 px-3 py-2 bg-background rounded-md text-sm text-muted-foreground">
                {user.emailAddresses[0]?.emailAddress}
              </p>
            </div>

            {/* First Name */}
            <div>
              <label className="text-sm font-medium">First Name</label>
              {isEditing ? (
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) =>
                    setFormData({ ...formData, firstName: e.target.value })
                  }
                  placeholder="Enter your first name"
                  className="w-full mt-1 px-3 py-2 border border-border rounded-md text-sm"
                />
              ) : (
                <p className="mt-1 px-3 py-2 bg-background rounded-md text-sm">
                  {formData.firstName || 'Not set'}
                </p>
              )}
            </div>

            {/* Last Name */}
            <div>
              <label className="text-sm font-medium">Last Name</label>
              {isEditing ? (
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) =>
                    setFormData({ ...formData, lastName: e.target.value })
                  }
                  placeholder="Enter your last name"
                  className="w-full mt-1 px-3 py-2 border border-border rounded-md text-sm"
                />
              ) : (
                <p className="mt-1 px-3 py-2 bg-background rounded-md text-sm">
                  {formData.lastName || 'Not set'}
                </p>
              )}
            </div>
          </div>

          {/* Phone Number Section */}
          <div className="mt-6">
            <PhoneNumberInput
              value={user.phoneNumbers?.[0]?.phoneNumber || ''}
              label="Mobile Number"
              onSave={handlePhoneUpdate}
              isLoading={isSaving}
            />
          </div>

          {/* Security Section */}
          <div className="mt-8 pt-6 border-t">
            <SecuritySessions />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t mt-6">
            {isEditing ? (
              <>
                <Button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex-1"
                >
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button
                  onClick={handleCancel}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
              </>
            ) : (
              <Button onClick={() => setIsEditing(true)} className="w-full">
                Edit Profile
              </Button>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}

'use client'

import { useState, useRef } from 'react'
import { useUser } from '@clerk/nextjs'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Camera, X } from 'lucide-react'

interface ProfileCardProps {
  onSave: (firstName: string, lastName: string, imageUrl: string | null) => Promise<void>
  isLoading?: boolean
  phoneNumber?: string | null
  onPhoneUpdate?: (phone: string) => Promise<void>
}

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export function ProfileCard({ onSave, isLoading = false, phoneNumber, onPhoneUpdate }: ProfileCardProps) {
  const { user } = useUser()
  const [editing, setEditing] = useState(false)
  const [firstName, setFirstName] = useState(user?.firstName || '')
  const [lastName, setLastName] = useState(user?.lastName || '')
  const [imagePreview, setImagePreview] = useState<string | null>(user?.imageUrl || null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setError(null)

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Only JPEG, PNG, and WebP images are allowed')
      return
    }

    if (file.size > MAX_FILE_SIZE) {
      setError('Image size must not exceed 10 MB')
      return
    }

    setImageFile(file)
    const reader = new FileReader()
    reader.onloadend = () => {
      setImagePreview(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleRemoveImage = () => {
    setImagePreview(null)
    setImageFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSave = async () => {
    setError(null)

    if (!firstName.trim()) {
      setError('First name is required')
      return
    }

    try {
      setSaving(true)
      let imageUrl = imagePreview

      // If image was removed, pass empty string
      if (imagePreview === null && user?.imageUrl) {
        imageUrl = ''
      }

      await onSave(firstName, lastName, imageUrl)
      setEditing(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setEditing(false)
    setError(null)
    setFirstName(user?.firstName || '')
    setLastName(user?.lastName || '')
    setImagePreview(user?.imageUrl || null)
    setImageFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  if (isLoading) {
    return null
  }

  return (
    <div className="p-4 border border-border rounded-lg" data-testid="profile-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">Profile</h3>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="text-sm text-primary hover:underline transition-colors"
            data-testid="profile-edit-button"
          >
            Edit
          </button>
        )}
      </div>

      {error && (
        <div className="p-3 mb-3 bg-destructive/10 border border-destructive/30 rounded-md">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      {editing ? (
        <div className="space-y-4">
          {/* Profile Image */}
          <div className="flex flex-col items-center gap-4">
            <div className="relative w-24 h-24 rounded-full overflow-hidden bg-muted border border-border">
              {imagePreview ? (
                <Image
                  src={imagePreview}
                  alt="Profile preview"
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Camera className="w-8 h-8 text-muted-foreground" />
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="hidden"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                Upload Image
              </Button>
              {imagePreview && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRemoveImage}
                >
                  Remove
                </Button>
              )}
            </div>
            <p className="text-xs text-muted-foreground text-center">
              Recommended: 1:1 aspect ratio, Max 10 MB (JPEG, PNG, WebP)
            </p>
          </div>

          {/* Name Fields */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium">First Name</label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="First name"
                className="w-full px-3 py-2 border border-border rounded-md text-sm"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Last Name</label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Last name"
                className="w-full px-3 py-2 border border-border rounded-md text-sm"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button
              onClick={handleSave}
              disabled={saving}
              size="sm"
              className="flex-1"
            >
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button
              onClick={handleCancel}
              variant="outline"
              size="sm"
              className="flex-1"
              disabled={saving}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-4">
          <div className="relative w-16 h-16 rounded-full overflow-hidden bg-muted border border-border flex-shrink-0">
            {imagePreview ? (
              <Image
                src={imagePreview}
                alt="Profile"
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Camera className="w-5 h-5 text-muted-foreground" />
              </div>
            )}
          </div>
          <div>
            <p className="font-medium">{firstName} {lastName}</p>
            <p className="text-sm text-muted-foreground">{user?.emailAddresses?.[0]?.emailAddress}</p>
          </div>
        </div>
      )}
    </div>
  )
}

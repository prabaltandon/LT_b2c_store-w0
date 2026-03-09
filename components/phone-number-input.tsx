'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'

interface PhoneNumberInputProps {
  value: string
  label?: string
  onSave: (phoneNumber: string) => Promise<void>
  isLoading?: boolean
  onSaveComplete?: () => void
}

export function PhoneNumberInput({
  value,
  label = 'Mobile Number',
  onSave,
  isLoading = false,
  onSaveComplete,
}: PhoneNumberInputProps) {
  const [editing, setEditing] = useState(false)
  const [phoneNumber, setPhoneNumber] = useState('')
  const [displayValue, setDisplayValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  // Keep track of the last valid saved value to prevent accidental deletes
  const savedValueRef = useRef('')

  // Only initialize and update component with non-empty values
  useEffect(() => {
    if (value && value.trim() !== '') {
      console.log('[v0] PhoneNumberInput - Setting value from prop:', value)
      const cleanedPhone = value.replace(/\D/g, '').slice(-10)
      setPhoneNumber(cleanedPhone)
      setDisplayValue(value)
      // Store as the saved value - this is our safety reference
      savedValueRef.current = value
    } else {
      console.log('[v0] PhoneNumberInput - Received empty value, preserving saved value:', savedValueRef.current)
      // If we receive an empty value but we have a saved value, restore it
      if (savedValueRef.current && savedValueRef.current.trim() !== '') {
        setDisplayValue(savedValueRef.current)
      }
    }
  }, [value])

  const handleSave = async () => {
    setError(null)

    // Validate phone number: only digits, minimum 10 digits
    const cleanPhone = phoneNumber.replace(/\D/g, '')

    if (cleanPhone.length === 0) {
      setError('Please enter a mobile number')
      return
    }

    if (cleanPhone.length < 10) {
      setError('Please enter a valid 10-digit mobile number')
      return
    }

    if (cleanPhone.length > 10) {
      setError('Mobile number should not exceed 10 digits')
      return
    }

    setSaving(true)
    try {
      const phoneWithCountryCode = `+91${cleanPhone}`
      console.log('[v0] Saving phone:', phoneWithCountryCode)
      await onSave(phoneWithCountryCode)
      console.log('[v0] Phone saved successfully')
      // Update the saved value ref after successful save
      savedValueRef.current = phoneWithCountryCode
      setDisplayValue(phoneWithCountryCode)
      setEditing(false)
      onSaveComplete?.()
    } catch (err) {
      console.error('[v0] Phone save error:', err)
      setError(err instanceof Error ? err.message : 'Failed to update phone number')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setEditing(false)
    setError(null)
    // Restore the last valid saved value
    if (savedValueRef.current && savedValueRef.current.trim() !== '') {
      const cleanedPhone = savedValueRef.current.replace(/\D/g, '').slice(-10) || ''
      setPhoneNumber(cleanedPhone)
    }
  }

  if (isLoading) {
    return null
  }

  return (
    <div className="p-4 border border-border rounded-lg">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">{label}</h3>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="text-sm text-primary hover:underline transition-colors"
            data-testid="phone-edit-button"
          >
            Edit
          </button>
        )}
      </div>

      {error && (
        <div className="p-3 mb-3 bg-destructive/10 border border-destructive/30 rounded-md" role="alert">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      {editing ? (
        <div className="space-y-3">
          <div className="flex items-center border border-border rounded-md overflow-hidden">
            <span className="bg-secondary px-3 py-2 font-medium text-sm whitespace-nowrap">
              +91
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={phoneNumber}
              onChange={(e) => {
                // Allow only digits
                const digits = e.target.value.replace(/\D/g, '')
                // Limit to 10 digits
                setPhoneNumber(digits.slice(0, 10))
              }}
              placeholder="98765 43210"
              maxLength="10"
              className="flex-1 px-3 py-2 text-sm outline-none bg-background"
              disabled={saving}
              data-testid="phone-input"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Enter 10-digit mobile number
          </p>
          <div className="flex gap-2">
            <Button
              onClick={handleSave}
              size="sm"
              className="flex-1"
              disabled={saving}
              data-testid="phone-save-button"
            >
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button
              onClick={handleCancel}
              variant="outline"
              size="sm"
              className="flex-1"
              disabled={saving}
              data-testid="phone-cancel-button"
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          {displayValue || 'No phone number added yet'}
        </p>
      )}
    </div>
  )
}

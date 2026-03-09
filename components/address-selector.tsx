'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Plus, Trash2, MapPin, Check, X } from 'lucide-react'
import { filterStates, INDIAN_STATES } from '@/lib/indian-states'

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

interface AddressSelectorProps {
  addresses: Address[]
  selectedAddress: Address | null
  onSelectAddress: (address: Address) => void
  onAddAddress: (address: Address) => void
  onDeleteAddress: (addressKey: string) => void
  canDelete?: boolean
}

export function AddressSelector({
  addresses,
  selectedAddress,
  onSelectAddress,
  onAddAddress,
  onDeleteAddress,
  canDelete = true,
}: AddressSelectorProps) {
  const [showForm, setShowForm] = useState(addresses.length === 0)
  const [formData, setFormData] = useState<Address>({
    label: 'Home',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    isDefault: addresses.length === 0,
  })
  const [error, setError] = useState<string | null>(null)
  const [stateSearch, setStateSearch] = useState('')
  const [showStateSuggestions, setShowStateSuggestions] = useState(false)
  const [stateSuggestions, setStateSuggestions] = useState<string[]>([])

  const handleSubmit = async () => {
    setError(null)
    setShowStateSuggestions(false)
    
    if (!formData.street || !formData.city || !formData.state || !formData.postalCode) {
      setError('Please fill in all address fields')
      return
    }

    // Validate postal code: must be exactly 6 digits (100000-999999)
    if (!/^\d{6}$/.test(formData.postalCode)) {
      setError('Postal code must be a valid 6-digit PIN code')
      return
    }

    const postalCodeNum = parseInt(formData.postalCode, 10)
    if (postalCodeNum < 100000 || postalCodeNum > 999999) {
      setError('Postal code must be between 100000 and 999999')
      return
    }

    try {
      const response = await fetch('/api/user/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const data = await response.json()
        onAddAddress(data.address)
        setFormData({
          label: 'Home',
          street: '',
          city: '',
          state: '',
          postalCode: '',
          country: 'India',
          isDefault: false,
        })
        setShowForm(false)
        setError(null)
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Failed to add address')
      }
    } catch (error) {
      console.error('[v0] Error adding address:', error)
      setError('Failed to add address. Please try again.')
    }
  }

  const handleDelete = async (addressKey: string) => {
    try {
      const response = await fetch('/api/user/addresses', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ addressKey }),
      })

      if (response.ok) {
        onDeleteAddress(addressKey)
      }
    } catch (error) {
      console.error('Error deleting address:', error)
      alert('Failed to delete address')
    }
  }

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-lg">Shipping Address</h3>

      {/* Saved Addresses */}
      {addresses.length > 0 && (
        <div className="space-y-3" data-testid="address-selector">
          {addresses.map((address) => (
            <div
              key={address._key}
              onClick={() => onSelectAddress(address)}
              className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                selectedAddress?._key === address._key
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4" />
                    <p className="font-medium">{address.label}</p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {address.street}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {address.city}, {address.state} {address.postalCode}
                  </p>
                  <p className="text-sm text-muted-foreground">{address.country}</p>
                </div>
                {canDelete && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDelete(address._key!)
                    }}
                    className="p-2 hover:bg-destructive/10 rounded text-destructive transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Address Form */}
      {showForm ? (
        <div className="p-4 border border-border rounded-lg space-y-3">
          {/* Form Header with Close Button */}
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-semibold text-sm">Add New Address</h3>
            <button
              onClick={() => setShowForm(false)}
              className="p-1 hover:bg-secondary rounded transition-colors"
              aria-label="Close form"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-md">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}
          
          <div>
            <label className="text-sm font-medium">Label</label>
            <select
              value={formData.label}
              onChange={(e) =>
                setFormData({ ...formData, label: e.target.value })
              }
              className="w-full px-3 py-2 border border-border rounded-md text-sm"
            >
              <option>Home</option>
              <option>Office</option>
              <option>Other</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium">Street Address</label>
            <input
              type="text"
              value={formData.street}
              onChange={(e) =>
                setFormData({ ...formData, street: e.target.value })
              }
              placeholder=""
              className="w-full px-3 py-2 border border-border rounded-md text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium">City</label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) =>
                  setFormData({ ...formData, city: e.target.value })
                }
                placeholder=""
                className="w-full px-3 py-2 border border-border rounded-md text-sm"
              />
            </div>
            <div className="relative">
              <label className="text-sm font-medium">State</label>
              <input
                type="text"
                value={formData.state}
                onChange={(e) => {
                  const value = e.target.value
                  setFormData({ ...formData, state: value })
                  setStateSearch(value)
                  
                  if (value.length >= 3) {
                    const suggestions = filterStates(value)
                    setStateSuggestions(suggestions)
                    setShowStateSuggestions(suggestions.length > 0)
                  } else {
                    setShowStateSuggestions(false)
                    setStateSuggestions([])
                  }
                }}
                onFocus={() => {
                  if (formData.state.length >= 3) {
                    const suggestions = filterStates(formData.state)
                    setStateSuggestions(suggestions)
                    setShowStateSuggestions(suggestions.length > 0)
                  }
                }}
                placeholder=""
                className="w-full px-3 py-2 border border-border rounded-md text-sm"
              />
              
              {/* State Suggestions Dropdown */}
              {showStateSuggestions && stateSuggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-background border border-border rounded-md shadow-lg z-10 max-h-48 overflow-y-auto">
                  {stateSuggestions.map((state) => (
                    <button
                      key={state}
                      onClick={() => {
                        setFormData({ ...formData, state })
                        setShowStateSuggestions(false)
                        setStateSearch('')
                      }}
                      className="w-full px-3 py-2 text-left text-sm hover:bg-secondary flex items-center justify-between transition-colors"
                    >
                      {state}
                      {formData.state === state && (
                        <Check className="w-4 h-4 text-primary" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium">Postal Code</label>
              <input
                type="text"
                inputMode="numeric"
                value={formData.postalCode}
                onChange={(e) => {
                  // Allow only digits
                  const digits = e.target.value.replace(/\D/g, '')
                  // Limit to 6 digits (valid PIN code length)
                  setFormData({ ...formData, postalCode: digits.slice(0, 6) })
                }}
                maxLength="6"
                placeholder=""
                className="w-full px-3 py-2 border border-border rounded-md text-sm"
              />
              {formData.postalCode && formData.postalCode.length === 6 && (
                <p className="text-xs text-muted-foreground mt-1">
                  Valid PIN code
                </p>
              )}
              {formData.postalCode && formData.postalCode.length < 6 && formData.postalCode.length > 0 && (
                <p className="text-xs text-muted-foreground mt-1">
                  {6 - formData.postalCode.length} more digit(s) needed
                </p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium">Country</label>
              <div className="w-full px-3 py-2 border border-border rounded-md text-sm bg-secondary text-foreground flex items-center">
                India
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleSubmit}
              className="flex-1"
              size="sm"
            >
              Save Address
            </Button>
            {addresses.length > 0 && (
              <Button
                onClick={() => setShowForm(false)}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                Cancel
              </Button>
            )}
          </div>
        </div>
      ) : (
        <Button
          onClick={() => setShowForm(true)}
          variant="outline"
          className="w-full"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add New Address
        </Button>
      )}
    </div>
  )
}

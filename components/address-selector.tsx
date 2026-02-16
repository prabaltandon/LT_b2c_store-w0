'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Plus, Trash2, MapPin } from 'lucide-react'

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
}

export function AddressSelector({
  addresses,
  selectedAddress,
  onSelectAddress,
  onAddAddress,
  onDeleteAddress,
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

  const handleSubmit = async () => {
    setError(null)
    
    if (!formData.street || !formData.city || !formData.state || !formData.postalCode) {
      setError('Please fill in all address fields')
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
        <div className="space-y-3">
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
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDelete(address._key!)
                  }}
                  className="p-2 hover:bg-destructive/10 rounded text-destructive transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Address Form */}
      {showForm ? (
        <div className="p-4 border border-border rounded-lg space-y-3">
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
              placeholder="123 Main St"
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
                placeholder="New York"
                className="w-full px-3 py-2 border border-border rounded-md text-sm"
              />
            </div>
            <div>
              <label className="text-sm font-medium">State</label>
              <input
                type="text"
                value={formData.state}
                onChange={(e) =>
                  setFormData({ ...formData, state: e.target.value })
                }
                placeholder="NY"
                className="w-full px-3 py-2 border border-border rounded-md text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium">Postal Code</label>
              <input
                type="text"
                value={formData.postalCode}
                onChange={(e) =>
                  setFormData({ ...formData, postalCode: e.target.value })
                }
                placeholder="10001"
                className="w-full px-3 py-2 border border-border rounded-md text-sm"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Country</label>
              <input
                type="text"
                value={formData.country}
                onChange={(e) =>
                  setFormData({ ...formData, country: e.target.value })
                }
                placeholder="India"
                className="w-full px-3 py-2 border border-border rounded-md text-sm"
              />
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

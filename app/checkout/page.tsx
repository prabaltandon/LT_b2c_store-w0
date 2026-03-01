'use client'

import { useEffect, useState } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { useCart } from '@/contexts/cart-context'
import { AddressSelector } from '@/components/address-selector'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'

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

interface User {
  _id?: string
  phone?: string
  email?: string
  firstName?: string
  lastName?: string
}

export default function CheckoutPage() {
  const router = useRouter()
  const { isSignedIn, isLoaded } = useAuth()
  const { user } = useUser()
  const { items, totalPrice } = useCart()

  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [userData, setUserData] = useState<User | null>(null)
  const [editingPhone, setEditingPhone] = useState(false)
  const [phoneNumber, setPhoneNumber] = useState('')

  // Sync user to Sanity on first load
  useEffect(() => {
    if (isSignedIn && user) {
      const syncUser = async () => {
        try {
          const syncResponse = await fetch('/api/user/sync', { method: 'POST' })
          const syncData = await syncResponse.json()
          console.log('[v0] User sync response:', syncResponse.status, syncData)
          
          if (!syncResponse.ok) {
            console.error('[v0] User sync failed:', syncData.error)
          }
        } catch (error) {
          console.error('[v0] Error syncing user:', error)
        }
      }
      syncUser()
    }
  }, [isSignedIn, user])

  // Fetch addresses and phone number
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Add a small delay to ensure user sync is complete
        await new Promise(resolve => setTimeout(resolve, 500))
        
        const [addressesRes, phoneRes] = await Promise.all([
          fetch('/api/user/addresses'),
          fetch('/api/user/phone'),
        ])
        
        if (addressesRes.ok) {
          const data = await addressesRes.json()
          console.log('[v0] Addresses fetched:', data)
          setAddresses(data.addresses || [])
          const defaultAddr = data.addresses?.find((a: Address) => a.isDefault)
          if (defaultAddr) {
            setSelectedAddress(defaultAddr)
          } else if (data.addresses?.length > 0) {
            setSelectedAddress(data.addresses[0])
          }
        }
        
        if (phoneRes.ok) {
          const data = await phoneRes.json()
          console.log('[v0] Phone fetched:', data)
          setUserData({ phone: data.phone })
          setPhoneNumber(data.phone || '')
        }
      } catch (error) {
        console.error('[v0] Error fetching data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    if (isSignedIn && isLoaded) {
      fetchData()
    }
  }, [isSignedIn, isLoaded])

  // Redirect if not signed in
  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push('/cart')
    }
  }, [isLoaded, isSignedIn, router])

  if (!isLoaded || !isSignedIn) {
    return null
  }

  const handlePhoneUpdate = async () => {
    // Validate phone number: only digits, minimum 10 digits
    const cleanPhone = phoneNumber.replace(/\D/g, '')
    
    if (cleanPhone.length < 10) {
      alert('Please enter a valid 10-digit mobile number')
      return
    }

    if (cleanPhone.length > 10) {
      alert('Mobile number should not exceed 10 digits')
      return
    }

    try {
      // Prepend +91 to the phone number
      const phoneWithCountryCode = `+91${cleanPhone}`
      
      const response = await fetch('/api/user/phone', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phoneWithCountryCode }),
      })

      if (response.ok) {
        setEditingPhone(false)
        setUserData({ phone: phoneWithCountryCode })
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to update phone number')
      }
    } catch (error) {
      console.error('[v0] Error updating phone:', error)
      alert('Failed to update phone number')
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <Link href="/cart" className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="w-4 h-4" />
            Back to Cart
          </Link>
          <div className="text-center py-12">
            <h1 className="text-2xl font-semibold mb-2">Cart is Empty</h1>
            <p className="text-muted-foreground mb-6">Add items to your cart to proceed with checkout</p>
            <Link href="/">
              <Button>Continue Shopping</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <Link href="/cart" className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to Cart
        </Link>

        <h1 className="text-3xl font-semibold mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Checkout Form */}
          <div className="lg:col-span-2">
            {isLoading ? (
              <div className="text-center py-12">Loading address information...</div>
            ) : (
              <AddressSelector
                addresses={addresses}
                selectedAddress={selectedAddress}
                onSelectAddress={setSelectedAddress}
                onAddAddress={(address) => {
                  setAddresses([...addresses, address])
                  setSelectedAddress(address)
                }}
                onDeleteAddress={(addressKey) => {
                  const newAddresses = addresses.filter(a => a._key !== addressKey)
                  setAddresses(newAddresses)
                  if (selectedAddress?._key === addressKey) {
                    setSelectedAddress(newAddresses[0] || null)
                  }
                }}
                canDelete={false}
              />
            )}

            {/* Mobile Number Section */}
            {!isLoading && (
              <div className="mt-8 p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Contact Number</h3>
                  {!editingPhone && (
                    <button
                      onClick={() => setEditingPhone(true)}
                      className="text-sm text-primary hover:underline"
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
                          // Allow only digits
                          const digits = e.target.value.replace(/\D/g, '')
                          // Limit to 10 digits
                          setPhoneNumber(digits.slice(0, 10))
                        }}
                        placeholder="98765 43210"
                        maxLength="10"
                        className="flex-1 px-3 py-2 text-sm outline-none bg-background"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Enter 10-digit mobile number
                    </p>
                    <div className="flex gap-2">
                      <Button
                        onClick={handlePhoneUpdate}
                        size="sm"
                        className="flex-1"
                      >
                        Save
                      </Button>
                      <Button
                        onClick={() => {
                          setEditingPhone(false)
                          // Extract just the digits from stored phone number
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
            )}

          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-secondary rounded-lg p-6 sticky top-4">
              <h2 className="text-lg font-semibold mb-4">Order Summary</h2>

              {/* Items */}
              <div className="space-y-3 mb-4 max-h-96 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{item.productName}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.size} × {item.quantity}
                      </p>
                    </div>
                    <p className="font-medium ml-2">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-4 space-y-2 mb-6">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>₹{totalPrice.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Shipping</span>
                  <span>Free</span>
                </div>
                <div className="flex justify-between font-semibold text-base pt-2 border-t border-border">
                  <span>Total</span>
                  <span>₹{totalPrice.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <Button
                disabled={!selectedAddress}
                className="w-full h-12"
                size="lg"
              >
                {selectedAddress ? 'Proceed to Payment' : 'Select Address to Continue'}
              </Button>

              <p className="text-xs text-muted-foreground text-center mt-4">
                By placing an order, you agree to our Terms & Conditions
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

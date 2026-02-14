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

export default function CheckoutPage() {
  const router = useRouter()
  const { isSignedIn, isLoaded } = useAuth()
  const { user } = useUser()
  const { items, totalPrice } = useCart()

  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null)
  const [isLoading, setIsLoading] = useState(true)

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

  // Fetch addresses
  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        // Add a small delay to ensure user sync is complete
        await new Promise(resolve => setTimeout(resolve, 500))
        
        const response = await fetch('/api/user/addresses')
        console.log('[v0] Fetch addresses response:', response.status, response.statusText)
        
        if (response.ok) {
          const data = await response.json()
          console.log('[v0] Addresses fetched:', data)
          setAddresses(data.addresses || [])
          // Auto-select default address or first address
          const defaultAddr = data.addresses?.find(
            (a: Address) => a.isDefault
          )
          if (defaultAddr) {
            setSelectedAddress(defaultAddr)
          } else if (data.addresses?.length > 0) {
            setSelectedAddress(data.addresses[0])
          }
        } else {
          const error = await response.json()
          console.error('[v0] Failed to fetch addresses:', error)
        }
      } catch (error) {
        console.error('[v0] Error fetching addresses:', error)
      } finally {
        setIsLoading(false)
      }
    }

    if (isSignedIn && isLoaded) {
      fetchAddresses()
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
              />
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

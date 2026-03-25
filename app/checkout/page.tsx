'use client'

import { useEffect, useState } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { useCart } from '@/contexts/cart-context'
import { AddressSelector } from '@/components/address-selector'
import { PhoneNumberInput } from '@/components/phone-number-input'
import { CashfreePayment } from '@/components/cashfree-payment'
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
  const { items, totalPrice, clearCart, clearSavedCart } = useCart()

  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [userData, setUserData] = useState<User | null>(null)
  const [phoneNumber, setPhoneNumber] = useState('')
  const [isProcessingPayment, setIsProcessingPayment] = useState(false)
  const [paymentError, setPaymentError] = useState<string | null>(null)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [orderId, setOrderId] = useState<string | null>(null)
  const [redirectUrl, setRedirectUrl] = useState<string | null>(null)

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
          // Only set phone if it's not empty to prevent overwriting with empty value
          if (data.phone && data.phone.trim() !== '') {
            setUserData({ phone: data.phone })
            setPhoneNumber(data.phone)
          } else {
            // Initialize with empty state but don't overwrite if phoneNumber already has a value
            setUserData({ phone: '' })
            if (!phoneNumber) {
              setPhoneNumber('')
            }
          }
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
  }, [isSignedIn, isLoaded, phoneNumber])

  // Redirect if not signed in
  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push('/cart')
    }
  }, [isLoaded, isSignedIn, router])

  if (!isLoaded || !isSignedIn) {
    return null
  }

  const handlePhoneUpdate = async (phoneWithCountryCode: string) => {
    // Guard: Don't save empty phone numbers
    if (!phoneWithCountryCode || phoneWithCountryCode.trim() === '') {
      console.log('[v0] Skipping phone update in checkout with empty value')
      throw new Error('Phone number cannot be empty')
    }

    try {
      const response = await fetch('/api/user/phone', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phoneWithCountryCode }),
      })

      if (response.ok) {
        // Update local state and refetch from server to ensure data is fresh
        setUserData({ phone: phoneWithCountryCode })
        setPhoneNumber(phoneWithCountryCode)
        
        // Optionally refetch to ensure server state is synced
        const phoneRes = await fetch('/api/user/phone')
        if (phoneRes.ok) {
          const data = await phoneRes.json()
          console.log('[v0] Phone updated and verified:', data)
          setUserData({ phone: data.phone })
          setPhoneNumber(data.phone || '')
        }
      } else {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update phone number')
      }
    } catch (error) {
      throw error instanceof Error ? error : new Error('Failed to update phone number')
    }
  }

  const handleProceedToPayment = async () => {
    if (!selectedAddress) {
      setPaymentError('Please select a delivery address')
      return
    }

    if (!phoneNumber) {
      setPaymentError('Please provide a phone number')
      return
    }

    try {
      setIsProcessingPayment(true)
      setPaymentError(null)

      console.log('[v0] Initiating Cashfree payment...')

      // Create order in Sanity first
      const orderResponse = await fetch('/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          totalAmount: totalPrice,
          shippingAddress: {
            fullName: selectedAddress.label,
            phone: phoneNumber,
            street: selectedAddress.street,
            city: selectedAddress.city,
            state: selectedAddress.state,
            postalCode: selectedAddress.postalCode,
            country: selectedAddress.country,
          },
        }),
      })

      if (!orderResponse.ok) {
        const error = await orderResponse.json()
        throw new Error(error.error || 'Failed to create order')
      }

      const orderData = await orderResponse.json()
      console.log('[v0] Order created:', orderData)

      // Initiate Cashfree payment with the Sanity order number
      const paymentResponse = await fetch('/api/checkout/cashfree/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber: orderData.orderNumber, // Pass the Sanity order number
          userEmail: user?.emailAddresses?.[0]?.emailAddress, // Pass actual user email
          userName: user?.fullName || `${user?.firstName || ''} ${user?.lastName || ''}`.trim(), // Pass actual user name
          items,
          totalAmount: totalPrice,
          shippingAddress: {
            fullName: selectedAddress.label,
            phone: phoneNumber,
            street: selectedAddress.street,
            city: selectedAddress.city,
            state: selectedAddress.state,
            postalCode: selectedAddress.postalCode,
            country: selectedAddress.country,
          },
        }),
      })

      if (!paymentResponse.ok) {
        const error = await paymentResponse.json()
        throw new Error(error.error || 'Failed to initiate payment')
      }

      const paymentData = await paymentResponse.json()
      console.log('[v0] Payment session created:', paymentData)

      // Set payment details for rendering the payment component
      setSessionId(paymentData.sessionId)
      setOrderId(paymentData.orderId)
      setRedirectUrl(paymentData.redirectUrl)
      // Reset processing state so CashfreePayment component can be interacted with
      setIsProcessingPayment(false)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to process payment'
      setPaymentError(errorMessage)
      console.error('[v0] Payment error:', error)
      setIsProcessingPayment(false)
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
          <div className="lg:col-span-2 space-y-6">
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
              <PhoneNumberInput
                value={phoneNumber}
                onSave={handlePhoneUpdate}
                isLoading={isLoading}
              />
            )}

          </div>

              {/* Order Summary Sidebar */}
              <div className="lg:col-span-1">
            <div className="bg-secondary rounded-lg p-6 sticky top-4" data-testid="order-summary">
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
              {sessionId && orderId && redirectUrl ? (
                <CashfreePayment
                  orderId={orderId}
                  sessionId={sessionId}
                  redirectUrl={redirectUrl}
                  onSuccess={async () => {
                    console.log('[v0] Payment successful')
                    await clearCart()
                    await clearSavedCart()
                    router.push(`/payment/success?orderId=${orderId}`)
                  }}
                  onError={(error) => {
                    setPaymentError(error)
                    setSessionId(null)
                    setOrderId(null)
                    setRedirectUrl(null)
                  }}
                />
              ) : (
                <>
                  <Button
                    disabled={!selectedAddress || isProcessingPayment}
                    className="w-full h-12"
                    size="lg"
                    onClick={handleProceedToPayment}
                  >
                    {isProcessingPayment ? 'Processing...' : 'Proceed to Payment'}
                  </Button>

                  {paymentError && (
                    <div className="mt-4 p-3 bg-destructive/10 text-destructive text-sm rounded-lg">
                      {paymentError}
                    </div>
                  )}
                </>
              )}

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

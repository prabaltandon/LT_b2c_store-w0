'use client'

import Link from 'next/link'
import { useAuth, useUser } from '@clerk/nextjs'
import { useEffect, useState } from 'react'
import { AddressSelector } from '@/components/address-selector'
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

export default function AccountAddressesPage() {
  const { isSignedIn, isLoaded } = useAuth()
  const { user } = useUser()
  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Fetch addresses
  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        console.log('[v0] [ADDRESSES-PAGE] Starting fetch addresses')
        const response = await fetch('/api/user/addresses')

        console.log('[v0] [ADDRESSES-PAGE] Response status:', response.status)
        if (response.ok) {
          const data = await response.json()
          console.log('[v0] [ADDRESSES-PAGE] Fetched addresses data:', data)
          console.log('[v0] [ADDRESSES-PAGE] Addresses count:', data.addresses?.length || 0)
          
          setAddresses(data.addresses || [])
          
          if (data.addresses && data.addresses.length > 0) {
            console.log('[v0] [ADDRESSES-PAGE] Address details:')
            data.addresses.forEach((addr: Address, index: number) => {
              console.log(`  [${index}]: ${addr.label} - ${addr.street}, ${addr.city}, ${addr.state} ${addr.postalCode}`)
            })
          }
          
          const defaultAddr = data.addresses?.find((a: Address) => a.isDefault)
          if (defaultAddr) {
            console.log('[v0] [ADDRESSES-PAGE] Default address found:', defaultAddr.label)
            setSelectedAddress(defaultAddr)
          } else if (data.addresses?.length > 0) {
            console.log('[v0] [ADDRESSES-PAGE] No default address, using first')
            setSelectedAddress(data.addresses[0])
          }
        } else {
          console.error('[v0] [ADDRESSES-PAGE] API response not OK:', response.status)
        }
      } catch (error) {
        console.error('[v0] [ADDRESSES-PAGE] Error fetching addresses:', error)
      } finally {
        setIsLoading(false)
      }
    }

    if (isSignedIn && isLoaded) {
      fetchAddresses()
    }
  }, [isSignedIn, isLoaded])

  const handleAddAddress = (newAddress: Address) => {
    setAddresses([...addresses, newAddress])
  }

  const handleDeleteAddress = async (addressKey: string) => {
    try {
      const response = await fetch('/api/user/addresses', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ addressKey }),
      })

      if (response.ok) {
        setAddresses(addresses.filter((addr) => addr._key !== addressKey))
        if (selectedAddress?._key === addressKey) {
          setSelectedAddress(addresses.length > 1 ? addresses[0] : null)
        }
      }
    } catch (error) {
      console.error('[v0] Error deleting address:', error)
    }
  }

  const handleSelectAddress = (address: Address) => {
    setSelectedAddress(address)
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

  return (
    <main className="min-h-screen bg-background pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <Link href="/account" className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Account
        </Link>

        <h1 className="text-2xl font-bold mb-8">My Addresses</h1>

        {/* Address Selector Component */}
        <AddressSelector
          addresses={addresses}
          selectedAddress={selectedAddress}
          onSelectAddress={handleSelectAddress}
          onAddAddress={handleAddAddress}
          onDeleteAddress={handleDeleteAddress}
        />
      </div>
    </main>
  )
}

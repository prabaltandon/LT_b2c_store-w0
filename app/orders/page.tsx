'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/nextjs'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Package, Loader } from 'lucide-react'

interface Order {
  _id: string
  orderNumber: string
  status: string
  totalAmount: number
  items: Array<{
    productName: string
    quantity: number
  }>
  createdAt: string
  shipping?: {
    shippingStatus?: string
  }
}

export default function OrdersPage() {
  const { isSignedIn, isLoaded } = useAuth()
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isLoaded) return

    if (!isSignedIn) {
      router.push('/sign-in')
      return
    }

    const fetchOrders = async () => {
      try {
        setIsLoading(true)
        const response = await fetch('/api/orders')

        if (!response.ok) {
          throw new Error('Failed to fetch orders')
        }

        const data = await response.json()
        setOrders(data.orders || [])
      } catch (err) {
        console.error('[v0] Error fetching orders:', err)
        setError(err instanceof Error ? err.message : 'Failed to load orders')
      } finally {
        setIsLoading(false)
      }
    }

    fetchOrders()
  }, [isSignedIn, isLoaded, router])

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'delivered':
        return 'text-green-600'
      case 'shipped':
      case 'in_transit':
        return 'text-blue-600'
      case 'processing':
        return 'text-yellow-600'
      case 'cancelled':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  const getStatusLabel = (status: string): string => {
    return status
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  }

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <main className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/account" className="p-2 hover:bg-secondary rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Order History</h1>
            <p className="text-sm text-muted-foreground">View and manage your orders</p>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="border border-destructive rounded-lg p-4 mb-6 text-destructive">
            <p className="font-medium">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center py-12">
            <Loader className="w-8 h-8 text-primary animate-spin" />
          </div>
        )}

        {/* Orders List */}
        {!isLoading && orders.length > 0 && (
          <div className="space-y-4">
            {orders.map((order) => (
              <Link
                key={order._id}
                href={`/orders/${order._id}`}
                className="block border border-border rounded-lg p-6 hover:bg-secondary/30 transition-colors"
              >
                <div className="flex items-center justify-between gap-4">
                  {/* Order Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Package className="w-5 h-5 text-muted-foreground" />
                      <h3 className="font-semibold">{order.orderNumber}</h3>
                      <span className={`text-sm font-medium ${getStatusColor(order.status)}`}>
                        {getStatusLabel(order.status)}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {order.items.reduce((sum, item) => sum + item.quantity, 0)} item
                      {order.items.reduce((sum, item) => sum + item.quantity, 0) !== 1 ? 's' : ''} •{' '}
                      Ordered on {formatDate(order.createdAt)}
                    </p>
                  </div>

                  {/* Order Total */}
                  <div className="text-right">
                    <p className="text-lg font-semibold">
                      ₹{(order.totalAmount / 100).toFixed(2)}
                    </p>
                    <p className="text-sm text-muted-foreground">View details →</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && orders.length === 0 && !error && (
          <div className="border border-dashed border-border rounded-lg p-12 text-center">
            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold mb-2">No orders yet</h3>
            <p className="text-sm text-muted-foreground mb-6">
              You haven't placed any orders yet. Start shopping to see your orders here.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              Start Shopping
            </Link>
          </div>
        )}

        {/* Back to Account */}
        <div className="mt-8">
          <Link href="/account" className="text-sm text-primary hover:underline">
            ← Back to Account
          </Link>
        </div>
      </div>
    </main>
  )
}

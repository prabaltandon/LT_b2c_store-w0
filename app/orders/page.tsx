import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Package } from 'lucide-react'

export default async function OrdersPage() {
  const user = await currentUser()

  if (!user) {
    redirect('/sign-in')
  }

  // Placeholder order data
  const orders = [
    {
      id: 'ORD-001',
      date: '2024-02-15',
      total: '$249.99',
      status: 'Delivered',
      items: 3,
      statusColor: 'text-green-600',
    },
    {
      id: 'ORD-002',
      date: '2024-02-10',
      total: '$149.50',
      status: 'In Transit',
      items: 2,
      statusColor: 'text-blue-600',
    },
    {
      id: 'ORD-003',
      date: '2024-01-28',
      total: '$399.99',
      status: 'Delivered',
      items: 5,
      statusColor: 'text-green-600',
    },
  ]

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

        {/* Orders List */}
        <div className="space-y-4">
          {orders.length > 0 ? (
            orders.map((order) => (
              <div
                key={order.id}
                className="border border-border rounded-lg p-6 hover:bg-secondary/30 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-4">
                  {/* Order Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Package className="w-5 h-5 text-muted-foreground" />
                      <h3 className="font-semibold">{order.id}</h3>
                      <span className={`text-sm font-medium ${order.statusColor}`}>{order.status}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {order.items} item{order.items !== 1 ? 's' : ''} • Ordered on {order.date}
                    </p>
                  </div>

                  {/* Order Total */}
                  <div className="text-right">
                    <p className="text-lg font-semibold">{order.total}</p>
                    <p className="text-sm text-muted-foreground">View details →</p>
                  </div>
                </div>
              </div>
            ))
          ) : (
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
        </div>

        {/* Back to Account */}
        <div className="mt-8">
          <Link
            href="/account"
            className="text-sm text-primary hover:underline"
          >
            ← Back to Account
          </Link>
        </div>
      </div>
    </main>
  )
}

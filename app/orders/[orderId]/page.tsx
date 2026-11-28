import { auth } from '@clerk/nextjs/server'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Package, MapPin, CreditCard, FileText } from 'lucide-react'
import { fetchOrder } from '@/lib/orders'

interface OrderDetailPageProps {
  params: Promise<{ orderId: string }>
}

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const { userId } = await auth()
  if (!userId) {
    redirect('/sign-in')
  }

  const { orderId } = await params
  const order = await fetchOrder(orderId)

  if (!order || order.clerkId !== userId) {
    notFound()
  }

  const addressLine =
    order.shippingAddress?.address || order.shippingAddress?.addressLine1 || ''
  const postalCode =
    order.shippingAddress?.postalCode || order.shippingAddress?.pincode || ''

  return (
    <main className="min-h-screen bg-background pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <Link
          href="/orders"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Orders
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-1">Order {order.orderNumber}</h1>
            <p className="text-sm text-muted-foreground">
              Placed on{' '}
              {new Date(order.createdAt || order._createdAt).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-sm font-medium bg-secondary capitalize">
            {(order.status || 'pending').replace(/_/g, ' ')}
          </span>
        </div>

        <div className="space-y-6">
          {/* Items */}
          <section className="border border-border rounded-lg p-6">
            <h2 className="font-semibold flex items-center gap-2 mb-4">
              <Package className="w-5 h-5" />
              Order Items
            </h2>
            <div className="divide-y divide-border">
              {(order.items || []).map((item: any, idx: number) => (
                <div key={idx} className="py-3 flex justify-between gap-4 text-sm">
                  <div>
                    <p className="font-medium">{item.productName}</p>
                    <p className="text-muted-foreground">
                      Size: {item.size} {item.color ? `• Color: ${item.color}` : ''} • Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="font-semibold">
                    ₹{(((item.price || 0) * (item.quantity || 1)) / 100).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
            <div className="border-t border-border mt-4 pt-4 flex justify-between font-semibold">
              <span>Total</span>
              <span>₹{((order.totalAmount || 0) / 100).toFixed(2)}</span>
            </div>
          </section>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Shipping Address */}
            <section className="border border-border rounded-lg p-6">
              <h2 className="font-semibold flex items-center gap-2 mb-3">
                <MapPin className="w-5 h-5" />
                Shipping Address
              </h2>
              <div className="text-sm text-muted-foreground space-y-1">
                {order.shippingAddress?.fullName && (
                  <p className="font-medium text-foreground">{order.shippingAddress.fullName}</p>
                )}
                {addressLine && <p>{addressLine}</p>}
                <p>
                  {order.shippingAddress?.city}, {order.shippingAddress?.state} {postalCode}
                </p>
                <p>{order.shippingAddress?.country || 'India'}</p>
                {(order.shippingAddress?.phone || order.phone) && (
                  <p className="pt-1">Phone: {order.shippingAddress?.phone || order.phone}</p>
                )}
              </div>
            </section>

            {/* Payment & Invoice */}
            <section className="border border-border rounded-lg p-6">
              <h2 className="font-semibold flex items-center gap-2 mb-3">
                <CreditCard className="w-5 h-5" />
                Payment Details
              </h2>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>
                  Status:{' '}
                  <span className="font-medium text-foreground capitalize">
                    {order.payment?.status || 'pending'}
                  </span>
                </p>
                {order.payment?.paymentId && <p>Payment ID: {order.payment.paymentId}</p>}
                {order.invoiceShareLink && (
                  <a
                    href={order.invoiceShareLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-primary hover:underline pt-2"
                  >
                    <FileText className="w-4 h-4" />
                    Download Invoice
                  </a>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  )
}

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { fetchOrder, fetchUserOrders } from '@/lib/orders'

export async function GET(
  request: NextRequest,
  { params }: { params: { orderId?: string } }
) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const orderId = params.orderId?.[0]

    if (!orderId) {
      // Fetch all user orders
      const orders = await fetchUserOrders(userId)
      return NextResponse.json({ orders })
    }

    // Fetch single order
    const order = await fetchOrder(orderId)

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Verify order belongs to user
    if (order.clerkId !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    return NextResponse.json({ order })
  } catch (error) {
    console.error('[v0] Orders API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    )
  }
}

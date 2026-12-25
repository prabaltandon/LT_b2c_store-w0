import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { cms } from '@/lib/cms'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orderId: string[] }> }
) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { orderId: orderIdSegments } = await params
    const orderId = orderIdSegments?.[0]

    if (!orderId) {
      // Fetch all user orders
      const orders = await cms.orders.getByClerkId(userId)
      return NextResponse.json({ orders })
    }

    // Fetch single order
    const order = await cms.orders.getById(orderId)

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Verify order belongs to user
    if (order.clerkId !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    return NextResponse.json({ order })
  } catch (error) {
    console.error('[ORDERS-API] error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    )
  }
}

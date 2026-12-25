import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { cms } from '@/lib/cms'
import { confirmOrderPayment } from '@/lib/order-confirmation'

interface CashfreePaymentOrder {
  order_id: string
  order_amount: number
  order_status: string
  payment_status: string
  cf_payment_id?: string
  cf_order_id?: string
  payment_method?: string
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized', verified: false },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const orderId = searchParams.get('orderId')

    if (!orderId) {
      return NextResponse.json(
        { error: 'Order ID is required' },
        { status: 400 }
      )
    }

    const order = await cms.orders.getByOrderNumber(orderId)

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found', verified: false },
        { status: 404 }
      )
    }

    if (order.clerkId !== userId) {
      return NextResponse.json(
        { error: 'Forbidden', verified: false },
        { status: 403 }
      )
    }

    const CASHFREE_APP_ID = process.env.CASHFREE_APP_ID
    const CASHFREE_SECRET_KEY = process.env.CASHFREE_SECRET_KEY

    if (!CASHFREE_APP_ID || !CASHFREE_SECRET_KEY) {
      console.error('[PAYMENT] Cashfree credentials not configured')
      return NextResponse.json(
        { error: 'Payment gateway not configured' },
        { status: 500 }
      )
    }

    const apiUrl = CASHFREE_APP_ID.startsWith('TEST')
      ? `https://sandbox.cashfree.com/pg/orders/${encodeURIComponent(orderId)}`
      : `https://api.cashfree.com/pg/orders/${encodeURIComponent(orderId)}`

    const verifyResponse = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'x-api-version': '2023-08-01',
        'x-client-id': CASHFREE_APP_ID,
        'x-client-secret': CASHFREE_SECRET_KEY,
      },
    })

    const orderData: CashfreePaymentOrder = await verifyResponse.json()

    if (!verifyResponse.ok) {
      console.error('[PAYMENT] Cashfree API error:', orderData)
      return NextResponse.json(
        { error: 'Failed to verify payment', verified: false },
        { status: 500 }
      )
    }

    const isPaymentConfirmed =
      orderData.order_status === 'PAID' ||
      orderData.order_status === 'paid' ||
      orderData.payment_status === 'SUCCESS' ||
      orderData.payment_status === 'success'

    if (isPaymentConfirmed) {
      const expectedRupees = (order.totalAmount || 0) / 100
      if (typeof orderData.order_amount === 'number' && Math.abs(orderData.order_amount - expectedRupees) > 0.01) {
        return NextResponse.json(
          { error: 'Order amount mismatch', verified: false },
          { status: 400 }
        )
      }

      await confirmOrderPayment(order, {
        paymentId: orderData.cf_payment_id,
        orderId: orderData.cf_order_id,
        transactionId: orderData.cf_payment_id,
      })

      return NextResponse.json({
        verified: true,
        status: 'success',
        orderId,
        message: 'Payment verified successfully',
      })
    } else if (
      orderData.order_status === 'FAILED' ||
      orderData.order_status === 'failed' ||
      orderData.order_status === 'CANCELLED' ||
      orderData.order_status === 'cancelled'
    ) {
      if (order.status !== 'payment_confirmed') {
        await cms.orders.updateStatus(order._id, 'cancelled')
        await cms.orders.updatePaymentInfo(order._id, {
          status: 'failed',
          transactionId: orderData.cf_payment_id,
        })
      }

      return NextResponse.json(
        {
          verified: false,
          status: 'failed',
          orderId,
          message: 'Payment failed or was cancelled',
        },
        { status: 400 }
      )
    } else {
      return NextResponse.json({
        verified: false,
        status: 'pending',
        orderId,
        message: 'Payment is still pending',
      })
    }
  } catch (error) {
    console.error('[PAYMENT] Error verifying payment:', error)
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Internal server error',
        verified: false,
      },
      { status: 500 }
    )
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { getSanityWriteClient } from '@/lib/sanity'
import crypto from 'crypto'

interface CashfreeWebhookPayload {
  order_id: string
  order_amount: number
  order_currency: string
  customer_details: {
    customer_name: string
    customer_email: string
    customer_phone: string
  }
  order_status: string
  payment_method?: string
  payment_amount?: number
  cf_payment_id?: string
  cf_order_id?: string
  settlement_utr?: string
  created_at: string
}

export async function POST(request: NextRequest) {
  try {
    const body: CashfreeWebhookPayload = await request.json()

    console.log('[v0] Received Cashfree webhook:', {
      order_id: body.order_id,
      order_status: body.order_status,
    })

    const CASHFREE_SECRET_KEY = process.env.CASHFREE_SECRET_KEY

    if (!CASHFREE_SECRET_KEY) {
      console.error('[v0] Cashfree secret key not configured')
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      )
    }

    // Get the write client
    const sanityWriteClient = getSanityWriteClient()

    // Update order status in Sanity based on payment status
    if (body.order_status === 'PAID' || body.order_status === 'paid') {
      console.log('[v0] Payment successful for order:', body.order_id)

      // Find order in Sanity by orderNumber (which matches order_id)
      const query = `*[_type == "order" && orderNumber == $orderId][0]`
      const existingOrder = await sanityWriteClient.fetch(query, { orderId: body.order_id })

      if (existingOrder) {
        await sanityWriteClient
          .patch(existingOrder._id)
          .set({
            'status': 'payment_confirmed',
            'payment.status': 'success',
            'payment.paymentId': body.cf_payment_id,
            'payment.orderId': body.cf_order_id,
            'payment.transactionId': body.cf_payment_id,
            'payment.paidAt': new Date().toISOString(),
            'updatedAt': new Date().toISOString(),
          })
          .commit()

        console.log('[v0] Order status updated to payment_confirmed:', existingOrder._id)
      } else {
        console.warn('[v0] Order not found for orderId:', body.order_id)
      }

      return NextResponse.json({ status: 'success', message: 'Payment processed' })
    } else if (
      body.order_status === 'FAILED' ||
      body.order_status === 'failed' ||
      body.order_status === 'CANCELLED' ||
      body.order_status === 'cancelled'
    ) {
      console.log('[v0] Payment failed/cancelled for order:', body.order_id)

      // Find and update the order in Sanity
      const query = `*[_type == "order" && orderNumber == $orderId][0]`
      const existingOrder = await sanityWriteClient.fetch(query, { orderId: body.order_id })

      if (existingOrder) {
        await sanityWriteClient
          .patch(existingOrder._id)
          .set({
            'status': 'failed',
            'payment.status': 'failed',
            'payment.orderId': body.cf_order_id,
            'payment.transactionId': body.cf_payment_id,
            'updatedAt': new Date().toISOString(),
          })
          .commit()

        console.log('[v0] Order status updated to failed:', existingOrder._id)
      }

      return NextResponse.json({ status: 'failed', message: 'Payment failed' })
    }

    console.log('[v0] Webhook received for order status:', body.order_status)
    return NextResponse.json({ status: 'acknowledged', message: 'Webhook received' })
  } catch (error) {
    console.error('[v0] Error processing Cashfree webhook:', error)
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

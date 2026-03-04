import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { client as sanityClient } from '@/sanity/lib/client'

const CASHFREE_CLIENT_SECRET = process.env.CASHFREE_CLIENT_SECRET

interface CashfreeWebhookPayload {
  type: string
  data: {
    order: {
      order_id: string
      order_amount: number
      order_currency: string
      customer_details: {
        customer_id: string
        customer_email: string
        customer_phone: string
        customer_name: string
      }
      order_status: string
      payment_method: string
      cf_payment_id: string
      payment_time: string
    }
  }
}

function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const computedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex')

  return computedSignature === signature
}

export async function POST(request: NextRequest) {
  try {
    const signature = request.headers.get('x-webhook-signature')
    const payload = await request.text()

    if (!signature || !CASHFREE_CLIENT_SECRET) {
      console.error('[v0] Missing webhook signature or secret')
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }

    // Verify webhook signature
    const isValidSignature = verifyWebhookSignature(
      payload,
      signature,
      CASHFREE_CLIENT_SECRET
    )

    if (!isValidSignature) {
      console.error('[v0] Invalid webhook signature')
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    const webhookData: CashfreeWebhookPayload = JSON.parse(payload)
    console.log('[v0] Cashfree webhook received:', webhookData)

    const { type, data } = webhookData
    const { order } = data

    if (type === 'PAYMENT_SUCCESS_WEBHOOK') {
      console.log('[v0] Payment successful for order:', order.order_id)

      // Create order record in Sanity
      const orderData = {
        _type: 'order',
        orderNumber: `ORD-${Date.now()}`,
        clerkId: order.customer_details.customer_id,
        status: 'payment_confirmed',
        totalAmount: Math.round(order.order_amount * 100), // Store in paise
        payment: {
          gateway: 'cashfree',
          transactionId: order.cf_payment_id,
          paymentId: order.cf_payment_id,
          orderId: order.order_id,
          status: 'success',
          paidAt: new Date(order.payment_time).toISOString(),
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      // TODO: Fetch full order data from cart/session and complete the order record
      // This includes items, shipping address, etc.

      const createdOrder = await sanityClient.create(orderData)
      console.log('[v0] Order created in Sanity:', createdOrder._id)

      // TODO: Trigger shipment creation via Shiprocket
      // Call /api/shipping/shiprocket to create shipment

      return NextResponse.json({ success: true })
    }

    if (type === 'PAYMENT_FAILED_WEBHOOK') {
      console.log('[v0] Payment failed for order:', order.order_id)

      // TODO: Create failed payment record in Sanity
      // Update order status to failed

      return NextResponse.json({ success: true })
    }

    // Handle other webhook types as needed
    console.log('[v0] Unknown webhook type:', type)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[v0] Webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}

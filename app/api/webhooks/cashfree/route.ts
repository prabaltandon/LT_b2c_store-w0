import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { cms, getCmsWriteClient } from '@/lib/cms'
import { confirmOrderPayment } from '@/lib/order-confirmation'

const CASHFREE_CLIENT_SECRET = process.env.CASHFREE_CLIENT_SECRET || process.env.CASHFREE_SECRET_KEY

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
      payment_method?: string
      cf_payment_id?: string
      payment_time?: string
    }
  }
}

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  if (bufA.length !== bufB.length) {
    return false
  }
  return crypto.timingSafeEqual(bufA, bufB)
}

function verifyWebhookSignature(
  payload: string,
  signature: string,
  timestamp: string | null,
  secret: string
): boolean {
  if (timestamp) {
    const computedBase64 = crypto
      .createHmac('sha256', secret)
      .update(`${timestamp}${payload}`)
      .digest('base64')
    if (safeCompare(computedBase64, signature)) {
      return true
    }
  }

  const computedHex = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex')

  return safeCompare(computedHex, signature)
}

export async function POST(request: NextRequest) {
  try {
    const signature = request.headers.get('x-webhook-signature')
    const timestamp = request.headers.get('x-webhook-timestamp')
    const payload = await request.text()

    if (!signature || !CASHFREE_CLIENT_SECRET) {
      console.error('[WEBHOOK] Missing webhook signature or secret')
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }

    const isValidSignature = verifyWebhookSignature(
      payload,
      signature,
      timestamp,
      CASHFREE_CLIENT_SECRET
    )

    if (!isValidSignature) {
      console.error('[WEBHOOK] Invalid webhook signature')
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    const webhookData: CashfreeWebhookPayload = JSON.parse(payload)
    const { type, data } = webhookData
    const { order } = data

    if (type === 'PAYMENT_SUCCESS_WEBHOOK') {
      const existingOrder = await cms.orders.getByOrderNumber(order.order_id)

      if (existingOrder) {
        const expectedRupees = (existingOrder.totalAmount || 0) / 100
        if (Math.abs(order.order_amount - expectedRupees) > 0.01) {
          return NextResponse.json({ error: 'Order amount mismatch' }, { status: 400 })
        }

        await confirmOrderPayment(existingOrder, {
          paymentId: order.cf_payment_id,
          orderId: order.order_id,
          transactionId: order.cf_payment_id,
          paidAt: order.payment_time ? new Date(order.payment_time).toISOString() : undefined,
        })
      } else {
        const writeClient = getCmsWriteClient()
        await writeClient.create({
          _type: 'order',
          orderNumber: order.order_id || `ORD-${Date.now()}`,
          clerkId: order.customer_details.customer_id,
          customerName: order.customer_details.customer_name,
          customerEmail: order.customer_details.customer_email,
          phone: order.customer_details.customer_phone,
          status: 'payment_confirmed',
          totalAmount: Math.round(order.order_amount * 100),
          payment: {
            gateway: 'cashfree',
            transactionId: order.cf_payment_id,
            paymentId: order.cf_payment_id,
            orderId: order.order_id,
            status: 'success',
            paidAt: order.payment_time ? new Date(order.payment_time).toISOString() : new Date().toISOString(),
          },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })
      }

      return NextResponse.json({ success: true })
    }

    if (type === 'PAYMENT_FAILED_WEBHOOK') {
      const existingOrder = await cms.orders.getByOrderNumber(order.order_id)
      if (existingOrder && existingOrder.status !== 'payment_confirmed') {
        await cms.orders.updateStatus(existingOrder._id, 'failed')
        await cms.orders.updatePaymentInfo(existingOrder._id, {
          status: 'failed',
          transactionId: order.cf_payment_id,
        })
      }

      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[WEBHOOK] Webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}

import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { cms } from '@/lib/cms'
import { confirmOrderPayment } from '@/lib/order-confirmation'

interface CashfreeWebhookPayload {
  type?: string
  order_id?: string
  order_amount?: number
  order_status?: string
  cf_payment_id?: string
  cf_order_id?: string
  data?: {
    order?: {
      order_id?: string
      order_amount?: number
      order_status?: string
    }
    payment?: {
      cf_payment_id?: string
      payment_status?: string
      payment_amount?: number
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

/**
 * Verifies Cashfree webhook signatures (supports v3 x-webhook-signature + timestamp base64 and legacy hex).
 */
function verifyWebhookSignature(
  rawBody: string,
  signature: string,
  timestamp: string | null,
  secretKey: string
): boolean {
  try {
    if (timestamp) {
      const expectedBase64 = crypto
        .createHmac('sha256', secretKey)
        .update(`${timestamp}${rawBody}`)
        .digest('base64')
      if (safeCompare(expectedBase64, signature)) {
        return true
      }
    }

    const expectedHex = crypto
      .createHmac('sha256', secretKey)
      .update(rawBody)
      .digest('hex')
    return safeCompare(expectedHex, signature)
  } catch (error) {
    console.error('[WEBHOOK] Error verifying Cashfree signature:', error)
    return false
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature =
      request.headers.get('x-webhook-signature') ||
      request.headers.get('x-cashfree-signature')
    const timestamp = request.headers.get('x-webhook-timestamp')

    const CASHFREE_SECRET_KEY = process.env.CASHFREE_SECRET_KEY

    if (!CASHFREE_SECRET_KEY) {
      console.error('[WEBHOOK] Cashfree secret key not configured')
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      )
    }

    // Signature is mandatory - reject unsigned requests
    if (!signature || !verifyWebhookSignature(body, signature, timestamp, CASHFREE_SECRET_KEY)) {
      console.error('[WEBHOOK] Missing or invalid Cashfree webhook signature')
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      )
    }

    const webhookPayload: CashfreeWebhookPayload = JSON.parse(body)

    const orderId = webhookPayload.data?.order?.order_id || webhookPayload.order_id
    const orderAmount = webhookPayload.data?.order?.order_amount ?? webhookPayload.order_amount
    const paymentStatus = (
      webhookPayload.data?.payment?.payment_status ||
      webhookPayload.data?.order?.order_status ||
      webhookPayload.order_status ||
      ''
    ).toUpperCase()
    const cfPaymentId = webhookPayload.data?.payment?.cf_payment_id || webhookPayload.cf_payment_id
    const cfOrderId = webhookPayload.cf_order_id

    if (!orderId) {
      return NextResponse.json({ error: 'Missing order_id' }, { status: 400 })
    }

    const existingOrder = await cms.orders.getByOrderNumber(orderId)

    if (
      paymentStatus === 'PAID' ||
      paymentStatus === 'SUCCESS' ||
      webhookPayload.type === 'PAYMENT_SUCCESS_WEBHOOK'
    ) {
      if (existingOrder) {
        // Verify paid amount matches stored order total (paise -> rupees)
        const expectedRupees = (existingOrder.totalAmount || 0) / 100
        if (typeof orderAmount === 'number' && Math.abs(orderAmount - expectedRupees) > 0.01) {
          console.error('[WEBHOOK] Amount mismatch for order:', orderId, {
            expectedRupees,
            orderAmount,
          })
          return NextResponse.json({ error: 'Order amount mismatch' }, { status: 400 })
        }

        await confirmOrderPayment(existingOrder, {
          paymentId: cfPaymentId,
          orderId: cfOrderId,
          transactionId: cfPaymentId,
        })
      }

      return NextResponse.json({
        status: 'success',
        message: 'Payment processed by webhook',
        orderId,
      })
    }

    if (
      paymentStatus === 'FAILED' ||
      paymentStatus === 'CANCELLED' ||
      paymentStatus === 'USER_DROPPED' ||
      webhookPayload.type === 'PAYMENT_FAILED_WEBHOOK'
    ) {
      if (existingOrder && existingOrder.status !== 'payment_confirmed') {
        await cms.orders.updateStatus(existingOrder._id, 'failed')
        await cms.orders.updatePaymentInfo(existingOrder._id, {
          status: 'failed',
          orderId: cfOrderId,
          transactionId: cfPaymentId,
        })
      }

      return NextResponse.json({
        status: 'failed',
        message: 'Payment failed via webhook',
        orderId,
      })
    }

    return NextResponse.json({
      status: 'acknowledged',
      message: 'Webhook received',
      orderId,
    })
  } catch (error) {
    console.error('[WEBHOOK] Error processing Cashfree webhook:', error)
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

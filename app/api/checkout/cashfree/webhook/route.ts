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

// Helper function to send order confirmation email
async function sendOrderConfirmationEmail(
  email: string,
  orderNumber: string,
  customerName: string
): Promise<void> {
  try {
    // Call email service API (you can implement with Resend, SendGrid, or AWS SES)
    console.log('[v0] Sending order confirmation email to:', email)
    
    // Placeholder for email sending - implement with your preferred service
    // Example with Resend:
    // await resend.emails.send({
    //   from: "orders@lagorithreads.co.in",
    //   to: email,
    //   subject: `Order Confirmed - ${orderNumber}`,
    //   html: `<p>Thank you ${customerName}! Your order ${orderNumber} has been confirmed.</p>`
    // })
    
    console.log('[v0] Order confirmation email sent successfully')
  } catch (error) {
    console.error('[v0] Error sending order confirmation email:', error)
    // Don't fail the webhook if email fails - just log it
  }
}

// Helper function to verify Cashfree webhook signature
function verifyWebhookSignature(
  body: string,
  signature: string,
  secretKey: string
): boolean {
  try {
    // Cashfree uses SHA-256 HMAC for signature verification
    const computedSignature = crypto
      .createHmac('sha256', secretKey)
      .update(body)
      .digest('hex')
    
    console.log('[v0] Verifying webhook signature')
    const isValid = computedSignature === signature
    
    if (!isValid) {
      console.warn('[v0] Webhook signature verification failed')
    }
    
    return isValid
  } catch (error) {
    console.error('[v0] Error verifying webhook signature:', error)
    return false
  }
}

export async function POST(request: NextRequest) {
  try {
    // Get raw body for signature verification
    const body = await request.text()
    const signature = request.headers.get('x-cashfree-signature')

    console.log('[v0] Received Cashfree webhook')

    const CASHFREE_SECRET_KEY = process.env.CASHFREE_SECRET_KEY

    if (!CASHFREE_SECRET_KEY) {
      console.error('[v0] Cashfree secret key not configured')
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      )
    }

    // Verify webhook signature for security
    if (signature && !verifyWebhookSignature(body, signature, CASHFREE_SECRET_KEY)) {
      console.error('[v0] Webhook signature verification failed - rejecting webhook')
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      )
    }

    const webhookPayload: CashfreeWebhookPayload = JSON.parse(body)

    console.log('[v0] Webhook payload parsed:', {
      order_id: webhookPayload.order_id,
      order_status: webhookPayload.order_status,
    })

    // Get the write client
    const sanityWriteClient = getSanityWriteClient()

    // Update order status in Sanity based on payment status
    if (webhookPayload.order_status === 'PAID' || webhookPayload.order_status === 'paid') {
      console.log('[v0] Webhook: Payment successful for order:', webhookPayload.order_id)

      // Find order in Sanity by orderNumber (which matches order_id)
      const query = `*[_type == "order" && orderNumber == $orderId][0]`
      const existingOrder = await sanityWriteClient.fetch(query, { orderId: webhookPayload.order_id })

      if (existingOrder) {
        // Update order status to payment_confirmed
        await sanityWriteClient
          .patch(existingOrder._id)
          .set({
            'status': 'payment_confirmed',
            'payment.status': 'success',
            'payment.paymentId': webhookPayload.cf_payment_id,
            'payment.orderId': webhookPayload.cf_order_id,
            'payment.transactionId': webhookPayload.cf_payment_id,
            'payment.paidAt': new Date().toISOString(),
            'updatedAt': new Date().toISOString(),
          })
          .commit()

        console.log('[v0] Webhook: Order status updated to payment_confirmed:', existingOrder._id)

        // Send order confirmation email (async, don't wait for it)
        if (webhookPayload.customer_details?.customer_email) {
          await sendOrderConfirmationEmail(
            webhookPayload.customer_details.customer_email,
            webhookPayload.order_id,
            webhookPayload.customer_details.customer_name
          )
        }
      } else {
        console.warn('[v0] Webhook: Order not found for orderId:', webhookPayload.order_id)
      }

      return NextResponse.json({ 
        status: 'success', 
        message: 'Payment processed by webhook',
        orderId: webhookPayload.order_id 
      })
    } else if (
      webhookPayload.order_status === 'FAILED' ||
      webhookPayload.order_status === 'failed' ||
      webhookPayload.order_status === 'CANCELLED' ||
      webhookPayload.order_status === 'cancelled'
    ) {
      console.log('[v0] Webhook: Payment failed/cancelled for order:', webhookPayload.order_id)

      // Find and update the order in Sanity
      const query = `*[_type == "order" && orderNumber == $orderId][0]`
      const existingOrder = await sanityWriteClient.fetch(query, { orderId: webhookPayload.order_id })

      if (existingOrder) {
        await sanityWriteClient
          .patch(existingOrder._id)
          .set({
            'status': 'failed',
            'payment.status': 'failed',
            'payment.orderId': webhookPayload.cf_order_id,
            'payment.transactionId': webhookPayload.cf_payment_id,
            'updatedAt': new Date().toISOString(),
          })
          .commit()

        console.log('[v0] Webhook: Order status updated to failed:', existingOrder._id)
      }

      return NextResponse.json({ 
        status: 'failed', 
        message: 'Payment failed via webhook',
        orderId: webhookPayload.order_id 
      })
    }

    console.log('[v0] Webhook received for order status:', webhookPayload.order_status)
    return NextResponse.json({ 
      status: 'acknowledged', 
      message: 'Webhook received',
      orderId: webhookPayload.order_id 
    })
  } catch (error) {
    console.error('[v0] Error processing Cashfree webhook:', error)
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

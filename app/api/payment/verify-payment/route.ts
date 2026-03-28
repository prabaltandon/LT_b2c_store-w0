import { NextRequest, NextResponse } from 'next/server'
import { getSanityWriteClient } from '@/lib/sanity'
import { sendEmail, generateOrderConfirmationEmailHTML, generateOrderConfirmationEmailText } from '@/lib/email-service'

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
    const { searchParams } = new URL(request.url)
    const orderId = searchParams.get('orderId')

    if (!orderId) {
      return NextResponse.json(
        { error: 'Order ID is required' },
        { status: 400 }
      )
    }

    const CASHFREE_APP_ID = process.env.CASHFREE_APP_ID
    const CASHFREE_SECRET_KEY = process.env.CASHFREE_SECRET_KEY

    if (!CASHFREE_APP_ID || !CASHFREE_SECRET_KEY) {
      console.error('[v0] Cashfree credentials not configured')
      return NextResponse.json(
        { error: 'Payment gateway not configured' },
        { status: 500 }
      )
    }

    console.log('[v0] Verifying payment for order:', orderId)

    // Determine API endpoint based on credentials
    const apiUrl = CASHFREE_APP_ID.startsWith('TEST')
      ? `https://sandbox.cashfree.com/pg/orders/${orderId}`
      : `https://api.cashfree.com/pg/orders/${orderId}`

    console.log('[v0] Calling Cashfree API to verify order:', apiUrl)

    // Call Cashfree API to fetch order details
    const verifyResponse = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'x-api-version': '2023-08-01',
        'x-client-id': CASHFREE_APP_ID,
        'x-client-secret': CASHFREE_SECRET_KEY,
      },
    })

    const orderData: CashfreePaymentOrder = await verifyResponse.json()

    console.log('[v0] Cashfree order details:', {
      order_id: orderData.order_id,
      order_status: orderData.order_status,
      payment_status: orderData.payment_status,
    })

    if (!verifyResponse.ok) {
      console.error('[v0] Cashfree API error:', orderData)
      return NextResponse.json(
        { error: 'Failed to verify payment', verified: false },
        { status: 500 }
      )
    }

    // Get the write client
    const sanityWriteClient = getSanityWriteClient()

    // Find order in Sanity
    const query = `*[_type == "order" && orderNumber == $orderId][0]`
    const sanityOrder = await sanityWriteClient.fetch(query, { orderId: orderId })

    if (!sanityOrder) {
      console.error('[v0] Order not found in Sanity:', orderId)
      return NextResponse.json(
        { error: 'Order not found', verified: false },
        { status: 404 }
      )
    }

    // Verify payment status
    const isPaymentConfirmed =
      orderData.order_status === 'PAID' ||
      orderData.order_status === 'paid' ||
      orderData.payment_status === 'SUCCESS' ||
      orderData.payment_status === 'success'

    console.log('[v0] Payment verification result:', {
      orderId,
      isPaymentConfirmed,
      orderStatus: orderData.order_status,
      paymentStatus: orderData.payment_status,
    })

    if (isPaymentConfirmed) {
      // Update order status in Sanity only if not already confirmed
      if (sanityOrder.status !== 'payment_confirmed') {
        console.log('[v0] Updating order status to payment_confirmed')

        await sanityWriteClient
          .patch(sanityOrder._id)
          .set({
            'status': 'payment_confirmed',
            'payment.status': 'success',
            'payment.paymentId': orderData.cf_payment_id,
            'payment.orderId': orderData.cf_order_id,
            'payment.transactionId': orderData.cf_payment_id,
            'payment.paidAt': new Date().toISOString(),
            'payment.verifiedAt': new Date().toISOString(),
            'updatedAt': new Date().toISOString(),
          })
          .commit()

        console.log('[v0] Order updated in Sanity')

        // Send order confirmation email
        try {
          console.log('[v0] Sending order confirmation email to:', sanityOrder.customerEmail)
          
          const emailContent = {
            orderId: orderId,
            orderNumber: sanityOrder.orderNumber || orderId,
            customerName: sanityOrder.customerName || 'Valued Customer',
            customerEmail: sanityOrder.customerEmail,
            totalAmount: sanityOrder.totalAmount || orderData.order_amount || 0,
            currency: 'INR',
            items: sanityOrder.items || [],
            shippingAddress: sanityOrder.shippingAddress || {},
          }

          const htmlBody = generateOrderConfirmationEmailHTML(emailContent)
          const textBody = generateOrderConfirmationEmailText(emailContent)

          await sendEmail({
            to: sanityOrder.customerEmail,
            subject: `Order Confirmation - ${sanityOrder.orderNumber || orderId}`,
            htmlBody,
            textBody,
          })

          console.log('[v0] Order confirmation email sent successfully')
        } catch (emailError) {
          console.error('[v0] Failed to send order confirmation email:', emailError)
          // Don't throw error - order is already confirmed even if email fails
          // The user can still see their order in the success page
        }
      }

      return NextResponse.json({
        verified: true,
        status: 'success',
        orderId: orderId,
        message: 'Payment verified successfully',
      })
    } else if (
      orderData.order_status === 'FAILED' ||
      orderData.order_status === 'failed' ||
      orderData.order_status === 'CANCELLED' ||
      orderData.order_status === 'cancelled'
    ) {
      // Update order to failed status
      console.log('[v0] Updating order status to failed')

      await sanityWriteClient
        .patch(sanityOrder._id)
        .set({
          'status': 'payment_failed',
          'payment.status': 'failed',
          'payment.transactionId': orderData.cf_payment_id,
          'updatedAt': new Date().toISOString(),
        })
        .commit()

      return NextResponse.json(
        {
          verified: false,
          status: 'failed',
          orderId: orderId,
          message: 'Payment failed or was cancelled',
        },
        { status: 400 }
      )
    } else {
      // Payment is still pending
      console.log('[v0] Payment status is pending')

      return NextResponse.json({
        verified: false,
        status: 'pending',
        orderId: orderId,
        message: 'Payment is still pending',
      })
    }
  } catch (error) {
    console.error('[v0] Error verifying payment:', error)
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Internal server error',
        verified: false,
      },
      { status: 500 }
    )
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { SanityClient } from 'next-sanity'
import { client as sanityClient } from '@/sanity/lib/client'

// Cashfree API configuration
const CASHFREE_API_BASE_URL = 'https://api.cashfree.com/pg'
const CASHFREE_CLIENT_ID = process.env.CASHFREE_CLIENT_ID
const CASHFREE_CLIENT_SECRET = process.env.CASHFREE_CLIENT_SECRET
const CASHFREE_VERSION = '2023-08-01'

interface CheckoutPayload {
  productId: string
  productName: string
  price: number
  size: string
  color: string
  quantity: number
  userEmail: string
  userName: string
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!CASHFREE_CLIENT_ID || !CASHFREE_CLIENT_SECRET) {
      console.error('[v0] Cashfree credentials not configured')
      return NextResponse.json(
        { error: 'Payment gateway not configured' },
        { status: 500 }
      )
    }

    const body: CheckoutPayload = await request.json()
    const { productId, productName, price, size, color, quantity, userEmail, userName } = body

    if (!productName || !price || !size || !userEmail) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Calculate total amount in paise (Cashfree expects amount in paise)
    const totalAmount = Math.round(price * 100 * quantity)
    const orderId = `ORDER_${Date.now()}_${Math.random().toString(36).substr(2, 9).toUpperCase()}`

    console.log('[v0] Creating Cashfree order:', {
      orderId,
      totalAmount,
      userEmail,
      productName,
      quantity,
    })

    // Create payment session with Cashfree
    const cashfreeResponse = await fetch(`${CASHFREE_API_BASE_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-version': CASHFREE_VERSION,
        'x-client-id': CASHFREE_CLIENT_ID,
        'x-client-secret': CASHFREE_CLIENT_SECRET,
      },
      body: JSON.stringify({
        order_id: orderId,
        order_amount: totalAmount / 100, // Cashfree API expects amount in rupees
        order_currency: 'INR',
        customer_details: {
          customer_id: userId,
          customer_email: userEmail,
          customer_phone: '9999999999', // Will be updated from user data later
          customer_name: userName,
        },
        order_meta: {
          return_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/payment-success?order_id=${orderId}`,
          notify_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/webhooks/cashfree`,
        },
        order_note: `${productName} - Qty: ${quantity}, Size: ${size}`,
        order_tags: {
          productId,
          size,
          color,
          quantity: String(quantity),
        },
      }),
    })

    if (!cashfreeResponse.ok) {
      const errorData = await cashfreeResponse.json()
      console.error('[v0] Cashfree API error:', errorData)
      throw new Error(`Cashfree API error: ${errorData.message || 'Unknown error'}`)
    }

    const cashfreeOrder = await cashfreeResponse.json()
    console.log('[v0] Cashfree order created:', cashfreeOrder)

    // Return the payment session details
    return NextResponse.json({
      orderId: cashfreeOrder.order_id,
      paymentSessionId: cashfreeOrder.payment_session_id,
      amount: cashfreeOrder.order_amount,
      currency: cashfreeOrder.order_currency,
      redirectUrl: cashfreeOrder.redirect_url,
    })
  } catch (error) {
    console.error('[v0] Cashfree checkout error:', error)
    return NextResponse.json(
      {
        error: 'Failed to create checkout session',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import crypto from 'crypto'

interface OrderData {
  orderNumber: string // Sanity order number
  userEmail?: string // Actual user email
  userName?: string // Actual user name
  items: Array<{
    productId: string
    productName: string
    price: number
    quantity: number
    size: string
    color: string
  }>
  totalAmount: number
  shippingAddress: {
    fullName: string
    phone: string
    street: string
    city: string
    state: string
    postalCode: string
    country: string
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized - User not logged in' },
        { status: 401 }
      )
    }

    const orderData: OrderData = await request.json()

    if (!orderData.orderNumber) {
      return NextResponse.json(
        { error: 'Order number is required' },
        { status: 400 }
      )
    }

    if (!orderData.items || orderData.items.length === 0) {
      return NextResponse.json(
        { error: 'Cart is empty' },
        { status: 400 }
      )
    }

    if (!orderData.totalAmount || orderData.totalAmount <= 0) {
      return NextResponse.json(
        { error: 'Invalid total amount' },
        { status: 400 }
      )
    }

    if (!orderData.shippingAddress) {
      return NextResponse.json(
        { error: 'Shipping address is required' },
        { status: 400 }
      )
    }

    const CASHFREE_APP_ID = process.env.CASHFREE_APP_ID
    const CASHFREE_SECRET_KEY = process.env.CASHFREE_SECRET_KEY
    const APP_URL = process.env.NEXT_PUBLIC_APP_URL

    if (!CASHFREE_APP_ID || !CASHFREE_SECRET_KEY) {
      console.error('[v0] Cashfree credentials not configured')
      return NextResponse.json(
        { error: 'Payment gateway not configured' },
        { status: 500 }
      )
    }

    // Use the Sanity order number as Cashfree order ID
    const orderId = orderData.orderNumber

    console.log('[v0] Creating Cashfree payment session for Sanity order:', orderId)

    // Prepare Cashfree API payload for v3 API
    const cashfreePayload = {
      order_id: orderId,
      order_amount: orderData.totalAmount,
      order_currency: 'INR',
      customer_details: {
        customer_id: userId,
        customer_name: orderData.userName || orderData.shippingAddress.fullName, // Use actual user name if available
        customer_email: orderData.userEmail || userId, // Use actual user email if available
        customer_phone: orderData.shippingAddress.phone,
      },
      order_meta: {
        return_url: `${APP_URL}/payment/success?orderId=${orderId}`,
        notify_url: `${APP_URL}/api/checkout/cashfree/webhook`,
      },
      order_note: 'Order from Lagorithreads',
    }

    console.log('[v0] Cashfree payload prepared:', cashfreePayload)
    console.log('[v0] Using Cashfree credentials - App ID:', CASHFREE_APP_ID?.substring(0, 10) + '...')

    // Call Cashfree v3 API to create session - using test endpoint for test credentials
    const cashfreeApiUrl = CASHFREE_APP_ID?.startsWith('TEST') 
      ? 'https://sandbox.cashfree.com/pg/orders'
      : 'https://api.cashfree.com/pg/orders'

    console.log('[v0] Cashfree API URL:', cashfreeApiUrl)

    const cashfreeResponse = await fetch(
      cashfreeApiUrl,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-version': '2023-08-01',
          'x-client-id': CASHFREE_APP_ID,
          'x-client-secret': CASHFREE_SECRET_KEY,
        },
        body: JSON.stringify(cashfreePayload),
      }
    )

    const cashfreeData = await cashfreeResponse.json()

    if (!cashfreeResponse.ok) {
      console.error('[v0] Cashfree API error:', cashfreeData)
      return NextResponse.json(
        { error: cashfreeData.message || 'Failed to initiate payment' },
        { status: 500 }
      )
    }

    console.log('[v0] Cashfree session created successfully:', cashfreeData)

    // IMPORTANT: Cashfree API returns snake_case, but the frontend SDK requires camelCase
    // Convert payment_session_id to paymentSessionId for the frontend
    return NextResponse.json({
      paymentSessionId: cashfreeData.payment_session_id, // Convert to camelCase for SDK
      orderId: orderId,
      redirectUrl: cashfreeData.payment_link || cashfreeData.url,
    })
  } catch (error) {
    console.error('[v0] Error initiating Cashfree payment:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}

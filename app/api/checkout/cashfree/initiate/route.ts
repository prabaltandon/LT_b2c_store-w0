import { NextRequest, NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { cms } from '@/lib/cms'

interface InitiatePaymentRequest {
  orderNumber: string
  userEmail?: string
  userName?: string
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

    const body: InitiatePaymentRequest = await request.json()

    if (!body.orderNumber) {
      return NextResponse.json(
        { error: 'Order number is required' },
        { status: 400 }
      )
    }

    const CASHFREE_APP_ID = process.env.CASHFREE_APP_ID
    const CASHFREE_SECRET_KEY = process.env.CASHFREE_SECRET_KEY
    const APP_URL = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin

    if (!CASHFREE_APP_ID || !CASHFREE_SECRET_KEY) {
      console.error('[CASHFREE] Cashfree credentials not configured')
      return NextResponse.json(
        { error: 'Payment gateway not configured' },
        { status: 500 }
      )
    }

    // Fetch authoritative order from Sanity and verify ownership
    const sanityOrder = await cms.orders.getByOrderNumber(body.orderNumber)

    if (!sanityOrder) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    if (sanityOrder.clerkId !== userId) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    if (sanityOrder.status === 'payment_confirmed') {
      return NextResponse.json(
        { error: 'Order has already been paid' },
        { status: 400 }
      )
    }

    const orderAmountRupees = Number(((sanityOrder.totalAmount || 0) / 100).toFixed(2))
    if (orderAmountRupees <= 0) {
      return NextResponse.json(
        { error: 'Invalid order total amount' },
        { status: 400 }
      )
    }

    const clerkUser = await currentUser()
    const customerEmail =
      sanityOrder.customerEmail ||
      clerkUser?.primaryEmailAddress?.emailAddress ||
      clerkUser?.emailAddresses?.[0]?.emailAddress ||
      body.userEmail

    if (!customerEmail || !customerEmail.includes('@')) {
      return NextResponse.json(
        { error: 'A valid customer email is required for payment' },
        { status: 400 }
      )
    }

    const customerName =
      sanityOrder.customerName ||
      body.userName ||
      sanityOrder.shippingAddress?.fullName ||
      'Customer'

    const customerPhone =
      sanityOrder.phone ||
      sanityOrder.shippingAddress?.phone ||
      '9999999999'

    const orderId = sanityOrder.orderNumber

    // Prepare Cashfree API payload for v3 API
    const cashfreePayload = {
      order_id: orderId,
      order_amount: orderAmountRupees,
      order_currency: 'INR',
      customer_details: {
        customer_id: userId,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
      },
      order_meta: {
        return_url: `${APP_URL}/payment/success?orderId=${encodeURIComponent(orderId)}`,
        notify_url: `${APP_URL}/api/checkout/cashfree/webhook`,
      },
      order_note: 'Order from Lagorithreads',
    }

    const cashfreeApiUrl = CASHFREE_APP_ID.startsWith('TEST')
      ? 'https://sandbox.cashfree.com/pg/orders'
      : 'https://api.cashfree.com/pg/orders'

    const cashfreeResponse = await fetch(cashfreeApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-version': '2023-08-01',
        'x-client-id': CASHFREE_APP_ID,
        'x-client-secret': CASHFREE_SECRET_KEY,
      },
      body: JSON.stringify(cashfreePayload),
    })

    const cashfreeData = await cashfreeResponse.json()

    if (!cashfreeResponse.ok) {
      console.error('[CASHFREE] API error:', cashfreeData)
      return NextResponse.json(
        { error: cashfreeData.message || 'Failed to initiate payment' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      paymentSessionId: cashfreeData.payment_session_id,
      orderId,
      redirectUrl: cashfreeData.payment_link || cashfreeData.url || `${APP_URL}/payment/success?orderId=${encodeURIComponent(orderId)}`,
    })
  } catch (error) {
    console.error('[CASHFREE] Error initiating Cashfree payment:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}

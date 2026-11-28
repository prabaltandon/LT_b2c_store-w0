import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import crypto from 'crypto'
import { cms } from '@/lib/cms'

const CASHFREE_CLIENT_ID = process.env.CASHFREE_CLIENT_ID || process.env.CASHFREE_APP_ID
const CASHFREE_CLIENT_SECRET = process.env.CASHFREE_CLIENT_SECRET || process.env.CASHFREE_SECRET_KEY
const CASHFREE_VERSION = '2023-08-01'

interface CheckoutPayload {
  productId: string
  size: string
  color?: string
  quantity: number
  userEmail: string
  userName?: string
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!CASHFREE_CLIENT_ID || !CASHFREE_CLIENT_SECRET) {
      console.error('[CASHFREE] Cashfree credentials not configured')
      return NextResponse.json(
        { error: 'Payment gateway not configured' },
        { status: 500 }
      )
    }

    const body: CheckoutPayload = await request.json()
    const { productId, size, color, quantity = 1, userEmail, userName } = body

    if (!productId || !size || !userEmail || !Number.isInteger(quantity) || quantity <= 0) {
      return NextResponse.json({ error: 'Missing or invalid required fields' }, { status: 400 })
    }

    const product = await cms.products.getById(productId)
    if (!product || typeof product.price !== 'number' || product.price <= 0) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    const totalAmountRupees = Number((product.price * quantity).toFixed(2))
    const orderId = `ORDER_${Date.now()}_${crypto.randomBytes(4).toString('hex').toUpperCase()}`
    const cashfreeApiBaseUrl = CASHFREE_CLIENT_ID.startsWith('TEST')
      ? 'https://sandbox.cashfree.com/pg'
      : 'https://api.cashfree.com/pg'
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin

    const cashfreeResponse = await fetch(`${cashfreeApiBaseUrl}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-version': CASHFREE_VERSION,
        'x-client-id': CASHFREE_CLIENT_ID,
        'x-client-secret': CASHFREE_CLIENT_SECRET,
      },
      body: JSON.stringify({
        order_id: orderId,
        order_amount: totalAmountRupees,
        order_currency: 'INR',
        customer_details: {
          customer_id: userId,
          customer_email: userEmail,
          customer_phone: '9999999999',
          customer_name: userName || 'Customer',
        },
        order_meta: {
          return_url: `${appUrl}/payment/success?orderId=${encodeURIComponent(orderId)}`,
          notify_url: `${appUrl}/api/webhooks/cashfree`,
        },
        order_note: `${product.name} - Qty: ${quantity}, Size: ${size}`,
        order_tags: {
          productId: product._id,
          size,
          color: color || product.color || '',
          quantity: String(quantity),
        },
      }),
    })

    if (!cashfreeResponse.ok) {
      const errorData = await cashfreeResponse.json()
      console.error('[CASHFREE] API error:', errorData)
      throw new Error(`Cashfree API error: ${errorData.message || 'Unknown error'}`)
    }

    const cashfreeOrder = await cashfreeResponse.json()

    return NextResponse.json({
      orderId: cashfreeOrder.order_id,
      paymentSessionId: cashfreeOrder.payment_session_id,
      amount: cashfreeOrder.order_amount,
      currency: cashfreeOrder.order_currency,
      redirectUrl: cashfreeOrder.redirect_url || cashfreeOrder.payment_link,
    })
  } catch (error) {
    console.error('[CASHFREE] checkout error:', error)
    return NextResponse.json(
      {
        error: 'Failed to create checkout session',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

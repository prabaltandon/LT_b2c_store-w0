import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { productId, productName, price, size, color, quantity } = body

    if (!productName || !price || !size) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const amount = Math.round(price * 100 * (quantity || 1)) // Razorpay expects amount in paise

    // Create order with Razorpay
    const orderResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64')}`,
      },
      body: JSON.stringify({
        amount,
        currency: 'INR',
        receipt: `order_${productId}_${Date.now()}`,
        notes: {
          productId,
          productName,
          size,
          color,
          quantity: quantity || 1,
        },
      }),
    })

    if (!orderResponse.ok) {
      throw new Error('Failed to create Razorpay order')
    }

    const order = await orderResponse.json()

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    })
  } catch (error) {
    console.error('[v0] Razorpay checkout error:', error)
    return NextResponse.json({ error: 'Failed to create checkout session' }, { status: 500 })
  }
}

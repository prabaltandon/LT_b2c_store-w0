import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { cms } from '@/lib/cms'

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { productId, size, color, quantity = 1 } = body

    if (!productId || !size || !Number.isInteger(quantity) || quantity <= 0) {
      return NextResponse.json({ error: 'Missing or invalid required fields' }, { status: 400 })
    }

    const product = await cms.products.getById(productId)
    if (!product || typeof product.price !== 'number' || product.price <= 0) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    const amount = Math.round(product.price * 100 * quantity) // Razorpay expects amount in paise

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
        receipt: `order_${product._id}_${Date.now()}`,
        notes: {
          userId,
          productId: product._id,
          productName: product.name,
          size,
          color: color || product.color || '',
          quantity,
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
    console.error('[CHECKOUT] Razorpay checkout error:', error)
    return NextResponse.json({ error: 'Failed to create checkout session' }, { status: 500 })
  }
}

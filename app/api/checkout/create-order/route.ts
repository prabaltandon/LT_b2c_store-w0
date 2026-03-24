import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { getSanityWriteClient } from '@/lib/sanity'

interface OrderItem {
  productId: string
  productName: string
  price: number
  quantity: number
  size: string
  color: string
}

interface ShippingAddress {
  fullName: string
  phone: string
  street: string
  city: string
  state: string
  postalCode: string
  country: string
}

interface OrderRequest {
  items: OrderItem[]
  totalAmount: number
  shippingAddress: ShippingAddress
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

    const orderData: OrderRequest = await request.json()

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

    // Generate unique order number
    const timestamp = Date.now()
    const randomString = Math.random().toString(36).substring(2, 8).toUpperCase()
    const orderNumber = `ORD${timestamp}${randomString}`

    console.log('[v0] Creating order:', orderNumber)

    // Get the write client and create order in Sanity
    const sanityWriteClient = getSanityWriteClient()
    const order = await sanityWriteClient.create({
      _type: 'order',
      orderNumber: orderNumber,
      clerkId: userId,
      status: 'pending',
      items: orderData.items.map((item) => ({
        productId: item.productId,
        productName: item.productName,
        price: item.price,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
      })),
      totalAmount: orderData.totalAmount,
      shippingAddress: {
        fullName: orderData.shippingAddress.fullName,
        phone: orderData.shippingAddress.phone,
        addressLine1: orderData.shippingAddress.street,
        city: orderData.shippingAddress.city,
        state: orderData.shippingAddress.state,
        pincode: orderData.shippingAddress.postalCode,
        country: orderData.shippingAddress.country,
      },
      payment: {
        gateway: 'cashfree',
        status: 'pending',
        transactionId: orderNumber, // Initial transaction ID is the order number
      },
      createdAt: new Date().toISOString(),
    })

    console.log('[v0] Order created in Sanity:', order._id, 'with orderNumber:', orderNumber)

    return NextResponse.json({
      orderId: order._id,
      orderNumber: orderNumber,
      status: 'created',
    })
  } catch (error) {
    console.error('[v0] Error creating order:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create order' },
      { status: 500 }
    )
  }
}

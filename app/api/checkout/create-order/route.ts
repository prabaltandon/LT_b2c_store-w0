import { NextRequest, NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import crypto from 'crypto'
import { cms, getCmsWriteClient } from '@/lib/cms'

interface OrderItemInput {
  productId: string
  productName?: string
  price?: number
  quantity: number
  size: string
  color?: string
}

interface ShippingAddressInput {
  fullName: string
  phone: string
  street: string
  city: string
  state: string
  postalCode: string
  country: string
}

interface OrderRequest {
  items: OrderItemInput[]
  totalAmount?: number
  shippingAddress: ShippingAddressInput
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

    if (!Array.isArray(orderData.items) || orderData.items.length === 0) {
      return NextResponse.json(
        { error: 'Cart is empty' },
        { status: 400 }
      )
    }

    const addr = orderData.shippingAddress
    if (
      !addr ||
      !addr.fullName?.trim() ||
      !addr.phone?.trim() ||
      !addr.street?.trim() ||
      !addr.city?.trim() ||
      !addr.state?.trim() ||
      !addr.postalCode?.trim()
    ) {
      return NextResponse.json(
        { error: 'Complete shipping address is required' },
        { status: 400 }
      )
    }

    // Recalculate prices and total server-side from authoritative CMS product records
    const verifiedItems: Array<{
      productId: string
      productName: string
      price: number // stored in paise
      quantity: number
      size: string
      color: string
    }> = []

    let serverTotalPaise = 0

    for (const item of orderData.items) {
      if (!item.productId || !Number.isInteger(item.quantity) || item.quantity <= 0 || !item.size) {
        return NextResponse.json(
          { error: 'Invalid order item payload' },
          { status: 400 }
        )
      }

      const product = await cms.products.getById(item.productId)
      if (!product || typeof product.price !== 'number' || product.price <= 0) {
        return NextResponse.json(
          { error: `Product unavailable or invalid price: ${item.productId}` },
          { status: 400 }
        )
      }

      const unitPricePaise = Math.round(product.price * 100)
      serverTotalPaise += unitPricePaise * item.quantity

      verifiedItems.push({
        productId: product._id,
        productName: product.name || item.productName || 'Product',
        price: unitPricePaise,
        quantity: item.quantity,
        size: item.size,
        color: product.color || item.color || '',
      })
    }

    if (serverTotalPaise <= 0) {
      return NextResponse.json(
        { error: 'Invalid total amount' },
        { status: 400 }
      )
    }

    const clerkUser = await currentUser()
    const customerEmail =
      clerkUser?.primaryEmailAddress?.emailAddress ||
      clerkUser?.emailAddresses?.[0]?.emailAddress ||
      ''
    const customerName =
      clerkUser?.fullName ||
      [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(' ') ||
      addr.fullName.trim()

    // Generate unique order number
    const timestamp = Date.now()
    const randomString = crypto.randomBytes(3).toString('hex').toUpperCase()
    const orderNumber = `ORD${timestamp}${randomString}`

    const sanityWriteClient = getCmsWriteClient()
    const now = new Date().toISOString()

    const order = await sanityWriteClient.create({
      _type: 'order',
      orderNumber,
      clerkId: userId,
      customerName,
      customerEmail,
      phone: addr.phone.trim(),
      status: 'pending',
      items: verifiedItems,
      totalAmount: serverTotalPaise,
      shippingAddress: {
        fullName: addr.fullName.trim(),
        phone: addr.phone.trim(),
        address: addr.street.trim(),
        addressLine1: addr.street.trim(),
        city: addr.city.trim(),
        state: addr.state.trim(),
        postalCode: addr.postalCode.trim(),
        pincode: addr.postalCode.trim(),
        country: addr.country?.trim() || 'India',
      },
      payment: {
        gateway: 'cashfree',
        status: 'pending',
        transactionId: orderNumber,
      },
      createdAt: now,
      updatedAt: now,
    })

    return NextResponse.json({
      orderId: order._id,
      orderNumber,
      totalAmount: serverTotalPaise,
      status: 'created',
    })
  } catch (error) {
    console.error('[CHECKOUT] Error creating order:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create order' },
      { status: 500 }
    )
  }
}

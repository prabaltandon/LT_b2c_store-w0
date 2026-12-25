import { NextRequest, NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import crypto from 'crypto'
import { cms } from '@/lib/cms'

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

    // Validate item payloads upfront before batch-fetching products
    for (const item of orderData.items) {
      if (!item.productId?.trim() || !Number.isInteger(item.quantity) || item.quantity <= 0 || !item.size?.trim()) {
        return NextResponse.json(
          { error: 'Invalid order item payload' },
          { status: 400 }
        )
      }
    }

    const uniqueProductIds = Array.from(
      new Set(orderData.items.map((item) => item.productId.trim()))
    )
    const products = await cms.products.getByIds(uniqueProductIds)
    const productByKey = new Map<string, (typeof products)[number]>()
    for (const product of products) {
      if (product._id) productByKey.set(String(product._id), product)
      if (product.id) productByKey.set(String(product.id), product)
      if (product.slug?.current) productByKey.set(String(product.slug.current), product)
    }

    // Recalculate prices, check per-size stock, and verify total server-side from authoritative CMS product records
    const verifiedItems: Array<{
      productId: string
      productName: string
      price: number // stored in paise
      quantity: number
      size: string
      color: string
    }> = []

    const requestedQtyByVariant = new Map<string, number>()
    let serverTotalPaise = 0

    for (const item of orderData.items) {
      const lookupKey = item.productId.trim()
      const requestedSize = item.size.trim()
      const product = productByKey.get(lookupKey)

      if (!product || typeof product.price !== 'number' || product.price <= 0) {
        return NextResponse.json(
          { error: `Product unavailable or invalid price: ${item.productId}` },
          { status: 400 }
        )
      }

      if (Array.isArray(product.sizeInventory) && product.sizeInventory.length > 0) {
        const sizeKey = requestedSize.toLowerCase()
        const sizeEntry = product.sizeInventory.find(
          (entry) => entry.size.trim().toLowerCase() === sizeKey
        )
        if (!sizeEntry || sizeEntry.quantity <= 0) {
          return NextResponse.json(
            { error: `Selected size '${requestedSize}' is out of stock for ${product.name}` },
            { status: 400 }
          )
        }

        const variantKey = `${product._id}:${sizeKey}`
        const cumulativeQty = (requestedQtyByVariant.get(variantKey) || 0) + item.quantity
        if (cumulativeQty > sizeEntry.quantity) {
          return NextResponse.json(
            {
              error: `Insufficient stock for ${product.name} (${sizeEntry.size}): ${sizeEntry.quantity} available`,
            },
            { status: 400 }
          )
        }
        requestedQtyByVariant.set(variantKey, cumulativeQty)
      }

      const unitPricePaise = Math.round(product.price * 100)
      serverTotalPaise += unitPricePaise * item.quantity

      verifiedItems.push({
        productId: product._id,
        productName: product.name || item.productName || 'Product',
        price: unitPricePaise,
        quantity: item.quantity,
        size: requestedSize,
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

    const order = await cms.orders.create({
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
    })

    return NextResponse.json({
      orderId: order._id,
      orderNumber,
      totalAmount: serverTotalPaise,
      status: 'created',
    })
  } catch (error) {
    const details =
      error instanceof Error
        ? error.message
        : error && typeof error === 'object'
          ? JSON.stringify(error)
          : String(error)
    console.error('[CHECKOUT] Error creating order:', details, error)
    return NextResponse.json(
      { error: 'Failed to create order', details },
      { status: 500 }
    )
  }
}

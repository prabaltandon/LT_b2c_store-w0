import { cmsReadClient, getCmsWriteClient } from './cms/config/client'

export interface OrderItemInput {
  productId: string
  productName: string
  price: number
  quantity: number
  size: string
  color: string
}

export interface ShippingAddressInput {
  fullName: string
  phone: string
  addressLine1: string
  addressLine2?: string
  city: string
  state: string
  pincode: string
  country: string
}

export interface CreateOrderPayload {
  clerkId: string
  items: OrderItemInput[]
  shippingAddress: ShippingAddressInput
  totalAmount: number
  paymentGateway: 'cashfree'
  transactionId: string
  paymentId: string
  orderId: string
}

// Generate unique order number
export function generateOrderNumber(): string {
  const timestamp = Date.now()
  const randomStr = Math.random().toString(36).substr(2, 9).toUpperCase()
  return `ORD-${timestamp}-${randomStr}`
}

// Create order in Sanity
export async function createOrder(payload: CreateOrderPayload) {
  try {
    const orderNumber = generateOrderNumber()
    const sanityClient = getCmsWriteClient()

    const order = {
      _type: 'order',
      orderNumber,
      clerkId: payload.clerkId,
      status: 'pending',
      items: payload.items.map((item) => ({
        _type: 'object',
        productId: item.productId,
        productName: item.productName,
        price: item.price,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
      })),
      totalAmount: Math.round(payload.totalAmount * 100), // Store in paise
      shippingAddress: {
        _type: 'object',
        fullName: payload.shippingAddress.fullName,
        phone: payload.shippingAddress.phone,
        addressLine1: payload.shippingAddress.addressLine1,
        addressLine2: payload.shippingAddress.addressLine2 || '',
        city: payload.shippingAddress.city,
        state: payload.shippingAddress.state,
        pincode: payload.shippingAddress.pincode,
        country: payload.shippingAddress.country,
      },
      payment: {
        _type: 'object',
        gateway: payload.paymentGateway,
        transactionId: payload.transactionId,
        paymentId: payload.paymentId,
        orderId: payload.orderId,
        status: 'success',
        paidAt: new Date().toISOString(),
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const createdOrder = await sanityClient.create(order)
    console.log('[v0] Order created:', createdOrder._id)

    return {
      success: true,
      orderId: createdOrder._id,
      orderNumber: createdOrder.orderNumber,
    }
  } catch (error) {
    console.error('[v0] Failed to create order:', error)
    throw error
  }
}

// Update order status
export async function updateOrderStatus(
  orderId: string,
  status: string
) {
  try {
    const sanityClient = getCmsWriteClient()
    const updatedOrder = await sanityClient
      .patch(orderId)
      .set({
        status,
        updatedAt: new Date().toISOString(),
      })
      .commit()

    console.log('[v0] Order status updated:', status)
    return { success: true }
  } catch (error) {
    console.error('[v0] Failed to update order status:', error)
    throw error
  }
}

// Update shipping information
export async function updateOrderShipping(
  orderId: string,
  shippingData: {
    shiprocketOrderId?: string
    shiprocketShipmentId?: string
    trackingNumber?: string
    carrier?: string
    carrierAwbNumber?: string
    shippedAt?: string
    shippingStatus?: string
  }
) {
  try {
    const sanityClient = getCmsWriteClient()
    const updatePayload: any = {
      'shipping.shiprocketOrderId': shippingData.shiprocketOrderId,
      'shipping.shiprocketShipmentId': shippingData.shiprocketShipmentId,
      'shipping.trackingNumber': shippingData.trackingNumber,
      'shipping.carrier': shippingData.carrier,
      'shipping.carrierAwbNumber': shippingData.carrierAwbNumber,
      'shipping.shippedAt': shippingData.shippedAt,
      'shipping.shippingStatus': shippingData.shippingStatus,
      updatedAt: new Date().toISOString(),
    }

    // Remove undefined values
    Object.keys(updatePayload).forEach((key) => {
      if (updatePayload[key] === undefined) {
        delete updatePayload[key]
      }
    })

    const updatedOrder = await sanityClient
      .patch(orderId)
      .set(updatePayload)
      .commit()

    console.log('[v0] Order shipping updated')
    return { success: true }
  } catch (error) {
    console.error('[v0] Failed to update order shipping:', error)
    throw error
  }
}

// Fetch user orders
export async function fetchUserOrders(clerkId: string) {
  try {
    const query = `
      *[_type == "order" && clerkId == $clerkId] | order(createdAt desc) {
        _id,
        orderNumber,
        status,
        totalAmount,
        items,
        shippingAddress,
        payment,
        shipping,
        createdAt,
        updatedAt,
      }
    `

    const orders = await cmsReadClient.fetch(query, { clerkId })
    return orders
  } catch (error) {
    console.error('[v0] Failed to fetch orders:', error)
    throw error
  }
}

// Fetch single order
export async function fetchOrder(orderId: string) {
  try {
    const order = await cmsReadClient.fetch(
      `*[_type == "order" && (_id == $orderId || orderNumber == $orderId)][0]`,
      { orderId }
    )
    return order
  } catch (error) {
    console.error('[v0] Failed to fetch order:', error)
    throw error
  }
}

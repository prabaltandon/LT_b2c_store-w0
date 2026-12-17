import { cms } from './cms'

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

export function generateOrderNumber(): string {
  const timestamp = Date.now()
  const randomStr = Math.random().toString(36).substring(2, 11).toUpperCase()
  return `ORD-${timestamp}-${randomStr}`
}

export async function createOrder(payload: CreateOrderPayload) {
  const orderNumber = generateOrderNumber()
  const created = await cms.orders.create({
    orderNumber,
    clerkId: payload.clerkId,
    status: 'pending',
    customerName: payload.shippingAddress.fullName,
    customerEmail: '',
    phone: payload.shippingAddress.phone,
    items: payload.items.map((item) => ({
      productId: item.productId,
      productName: item.productName,
      price: Math.round(item.price * 100),
      quantity: item.quantity,
      size: item.size,
      color: item.color,
    })),
    totalAmount: Math.round(payload.totalAmount * 100),
    shippingAddress: {
      fullName: payload.shippingAddress.fullName,
      phone: payload.shippingAddress.phone,
      address: payload.shippingAddress.addressLine1,
      addressLine1: payload.shippingAddress.addressLine1,
      addressLine2: payload.shippingAddress.addressLine2 || '',
      city: payload.shippingAddress.city,
      state: payload.shippingAddress.state,
      postalCode: payload.shippingAddress.pincode,
      pincode: payload.shippingAddress.pincode,
      country: payload.shippingAddress.country,
    },
    payment: {
      gateway: payload.paymentGateway,
      transactionId: payload.transactionId,
      paymentId: payload.paymentId,
      orderId: payload.orderId,
      status: 'success',
      paidAt: new Date().toISOString(),
    },
  })

  return {
    success: true,
    orderId: created._id,
    orderNumber: created.orderNumber,
  }
}

export async function updateOrderStatus(orderId: string, status: any) {
  await cms.orders.updateStatus(orderId, status)
  return { success: true }
}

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
  await cms.orders.updateShippingInfo(orderId, shippingData)
  return { success: true }
}

export async function fetchUserOrders(clerkId: string) {
  return cms.orders.getByClerkId(clerkId)
}

export async function fetchOrder(orderId: string) {
  return cms.orders.getById(orderId)
}

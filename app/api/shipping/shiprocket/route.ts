import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'

// Shiprocket API configuration
const SHIPROCKET_API_BASE_URL = 'https://apiv2.shiprocket.in'
const SHIPROCKET_EMAIL = process.env.SHIPROCKET_EMAIL
const SHIPROCKET_PASSWORD = process.env.SHIPROCKET_PASSWORD
const SHIPROCKET_API_TOKEN = process.env.SHIPROCKET_API_TOKEN

let cachedToken: string | null = null
let tokenExpiry: number = 0

async function getShiprocketToken(): Promise<string> {
  // Return cached token if still valid
  if (cachedToken && Date.now() < tokenExpiry) {
    return cachedToken
  }

  if (!SHIPROCKET_EMAIL || !SHIPROCKET_PASSWORD) {
    throw new Error('Shiprocket credentials not configured')
  }

  console.log('[v0] Fetching new Shiprocket token...')

  const tokenResponse = await fetch(`${SHIPROCKET_API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: SHIPROCKET_EMAIL,
      password: SHIPROCKET_PASSWORD,
    }),
  })

  if (!tokenResponse.ok) {
    const error = await tokenResponse.json()
    throw new Error(`Failed to authenticate with Shiprocket: ${error.message}`)
  }

  const data = await tokenResponse.json()
  if (!data.token || typeof data.token !== 'string') {
    throw new Error('Shiprocket authentication did not return a token')
  }
  cachedToken = data.token
  // Token expires in 24 hours, refresh after 23 hours
  tokenExpiry = Date.now() + 23 * 60 * 60 * 1000

  return data.token
}

interface CreateShipmentPayload {
  orderId: string
  orderNumber: string
  items: Array<{
    sku: string
    name: string
    quantity: number
    price: number
  }>
  shippingAddress: {
    fullName: string
    phone: string
    addressLine1: string
    addressLine2?: string
    city: string
    state: string
    pincode: string
    country: string
  }
  totalAmount: number
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body: CreateShipmentPayload = await request.json()
    const { orderId, orderNumber, items, shippingAddress, totalAmount } = body

    if (!orderId || !items || !shippingAddress) {
      return NextResponse.json(
        { error: 'Missing required fields for shipment creation' },
        { status: 400 }
      )
    }

    const token = await getShiprocketToken()

    console.log('[v0] Creating Shiprocket shipment for order:', orderId)

    // Create shipment with Shiprocket
    const shipmentResponse = await fetch(`${SHIPROCKET_API_BASE_URL}/orders/create/adhoc`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        order_id: orderId,
        order_date: new Date().toISOString(),
        pickup_location_id: 1, // Default location - can be configured
        billing_customer_name: shippingAddress.fullName,
        billing_address: shippingAddress.addressLine1,
        billing_address_2: shippingAddress.addressLine2 || '',
        billing_city: shippingAddress.city,
        billing_pincode: shippingAddress.pincode,
        billing_state: shippingAddress.state,
        billing_country: shippingAddress.country,
        billing_email: 'customer@example.com',
        billing_phone: shippingAddress.phone,
        shipping_is_billing: true,
        order_items: items.map((item) => ({
          name: item.name,
          sku: item.sku,
          units: item.quantity,
          selling_price: item.price,
        })),
        payment_method: 'Prepaid',
        sub_total: totalAmount,
        length: 10,
        breadth: 10,
        height: 10,
        weight: 0.5,
      }),
    })

    if (!shipmentResponse.ok) {
      const error = await shipmentResponse.json()
      console.error('[v0] Shiprocket API error:', error)
      throw new Error(`Failed to create shipment: ${error.message || 'Unknown error'}`)
    }

    const shipmentData = await shipmentResponse.json()
    console.log('[v0] Shiprocket shipment created:', shipmentData)

    // Get tracking details
    const trackingResponse = await fetch(
      `${SHIPROCKET_API_BASE_URL}/orders/${shipmentData.order_id}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      }
    )

    let trackingData = null
    if (trackingResponse.ok) {
      trackingData = await trackingResponse.json()
      console.log('[v0] Shiprocket tracking data:', trackingData)
    }

    return NextResponse.json({
      success: true,
      shiprocketOrderId: shipmentData.order_id,
      shiprocketShipmentId: shipmentData.shipment_id,
      trackingNumber: trackingData?.tracking_data?.track_url || '',
      carrier: trackingData?.carrier_name || 'Pending',
      awbNumber: trackingData?.awb_code || '',
    })
  } catch (error) {
    console.error('[v0] Shiprocket shipment creation error:', error)
    return NextResponse.json(
      {
        error: 'Failed to create shipment',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

// GET endpoint to fetch tracking information
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const orderId = searchParams.get('orderId')

    if (!orderId) {
      return NextResponse.json(
        { error: 'Order ID is required' },
        { status: 400 }
      )
    }

    const token = await getShiprocketToken()

    const trackingResponse = await fetch(
      `${SHIPROCKET_API_BASE_URL}/orders/${orderId}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      }
    )

    if (!trackingResponse.ok) {
      throw new Error('Failed to fetch tracking information')
    }

    const trackingData = await trackingResponse.json()

    return NextResponse.json({
      shiprocketOrderId: trackingData.order_id,
      shiprocketShipmentId: trackingData.shipment_id,
      trackingNumber: trackingData.tracking_data?.track_url || '',
      carrier: trackingData.carrier_name || '',
      awbNumber: trackingData.awb_code || '',
      status: trackingData.order_status || 'Pending',
      lastUpdate: trackingData.tracking_data?.last_update_at || '',
    })
  } catch (error) {
    console.error('[v0] Shiprocket tracking fetch error:', error)
    return NextResponse.json(
      {
        error: 'Failed to fetch tracking information',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

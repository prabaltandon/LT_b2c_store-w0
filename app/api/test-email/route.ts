import { NextRequest, NextResponse } from 'next/server'
import { sendEmail, generateOrderConfirmationEmailHTML, generateOrderConfirmationEmailText } from '@/lib/email-service'

/**
 * Test email endpoint - Send a test order confirmation email
 * Usage: POST /api/test-email
 * Body: { recipientEmail: "test@example.com" }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { recipientEmail } = body

    if (!recipientEmail) {
      return NextResponse.json(
        { error: 'recipientEmail is required' },
        { status: 400 }
      )
    }

    console.log('[v0] Test email endpoint called for:', recipientEmail)

    // Generate test order data
    const testOrderData = {
      orderId: 'TEST-' + Date.now(),
      orderNumber: 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
      customerName: 'Test Customer',
      customerEmail: recipientEmail,
      totalAmount: 15999, // in paise (₹159.99)
      currency: 'INR',
      items: [
        {
          name: 'Sustainable Cotton T-Shirt',
          quantity: 1,
          price: 9999, // ₹99.99
        },
        {
          name: 'Eco-Friendly Jeans',
          quantity: 1,
          price: 6000, // ₹60.00
        },
      ],
      shippingAddress: {
        name: 'Test Customer',
        address: '123 Test Street',
        city: 'Test City',
        state: 'Test State',
        postalCode: '123456',
        country: 'India',
      },
    }

    const htmlBody = generateOrderConfirmationEmailHTML(testOrderData)
    const textBody = generateOrderConfirmationEmailText(testOrderData)

    const messageId = await sendEmail({
      to: recipientEmail,
      subject: `Test Order Confirmation - ${testOrderData.orderNumber}`,
      htmlBody,
      textBody,
    })

    console.log('[v0] Test email sent successfully. Message ID:', messageId)

    return NextResponse.json({
      success: true,
      message: 'Test email sent successfully',
      messageId,
      orderId: testOrderData.orderId,
      recipientEmail,
    })
  } catch (error) {
    console.error('[v0] Test email failed:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
}

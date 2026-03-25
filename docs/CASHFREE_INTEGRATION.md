# Cashfree Payment Integration

## Overview

This document outlines the Cashfree payment gateway integration for the Lagorithreads B2C clothing e-commerce platform. The integration uses Cashfree's v3 API for payment processing.

## Architecture

### Components

1. **Checkout Page** (`/app/checkout/page.tsx`)
   - Displays cart items and order summary
   - Collects shipping address and phone number
   - Triggers payment initiation

2. **Create Order API** (`/app/api/checkout/create-order/route.ts`)
   - Creates order document in Sanity before payment
   - Stores order details and sets payment status to "pending"
   - Returns order ID and order number

3. **Cashfree Initiate API** (`/app/api/checkout/cashfree/initiate/route.ts`)
   - Initiates payment session with Cashfree v3 API
   - Generates unique order ID (ORD + timestamp + random string)
   - Returns session ID and payment redirect URL

4. **Cashfree Webhook** (`/app/api/checkout/cashfree/webhook/route.ts`)
   - Receives payment status updates from Cashfree
   - Updates order status in Sanity based on payment outcome
   - Handles success, failure, and cancellation statuses

5. **Payment Component** (`/components/cashfree-payment.tsx`)
   - Displays payment button
   - Redirects user to Cashfree payment page
   - Handles payment processing state

6. **Payment Success Page** (`/app/payment/success/page.tsx`)
   - Displays success confirmation
   - Shows order ID
   - Provides links to view orders or continue shopping

## Payment Flow

\`\`\`
1. User adds items to cart
2. User proceeds to checkout
3. User fills address and phone number
4. User clicks "Proceed to Payment"
   ↓
5. Checkout page calls /api/checkout/create-order
   - Order created in Sanity with status "pending"
   - Payment status set to "pending"
   ↓
6. Checkout page calls /api/checkout/cashfree/initiate
   - Session created with Cashfree API
   - Returns session ID and redirect URL
   ↓
7. CashfreePayment component renders "Proceed to Payment" button
8. User clicks button → redirected to Cashfree payment gateway
   ↓
9. User completes payment on Cashfree
   ↓
10. Cashfree sends webhook to /api/checkout/cashfree/webhook
    - Order status updated to "payment_confirmed"
    - Payment status updated to "success"
    - Payment ID and transaction ID stored
    ↓
11. User redirected to /payment/success page
12. Cart is cleared (local and saved cart)
\`\`\`

## Environment Variables

Required environment variables (set in Vercel):

\`\`\`
CASHFREE_APP_ID=TEST11008444f6c4bbddd17fc663cb4144480011
CASHFREE_SECRET_KEY=cfsk_ma_test_bed54e624bf43e3710226ee52004fab5_453d272e
NEXT_PUBLIC_APP_URL=https://your-domain.com
\`\`\`

## API Endpoints

### 1. Create Order

**POST** `/api/checkout/create-order`

Request:
\`\`\`json
{
  "items": [
    {
      "productId": "product-123",
      "productName": "T-Shirt",
      "price": 999,
      "quantity": 1,
      "size": "M",
      "color": "Blue"
    }
  ],
  "totalAmount": 999,
  "shippingAddress": {
    "fullName": "John Doe",
    "phone": "+919876543210",
    "street": "123 Main St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "postalCode": "400001",
    "country": "India"
  }
}
\`\`\`

Response:
\`\`\`json
{
  "orderId": "sanity-document-id",
  "orderNumber": "ORD1703001234567ABC",
  "status": "created"
}
\`\`\`

### 2. Initiate Payment

**POST** `/api/checkout/cashfree/initiate`

Request:
\`\`\`json
{
  "items": [...],
  "totalAmount": 999,
  "shippingAddress": {...}
}
\`\`\`

Response:
\`\`\`json
{
  "sessionId": "cftoken-123456",
  "orderId": "ORD1703001234567ABC",
  "redirectUrl": "https://test.cashfree.com/pg/checkout/post/submit"
}
\`\`\`

### 3. Webhook Verification

**POST** `/api/checkout/cashfree/webhook`

Webhook payload from Cashfree:
\`\`\`json
{
  "order_id": "ORD1703001234567ABC",
  "order_amount": 999,
  "order_currency": "INR",
  "order_status": "PAID",
  "cf_payment_id": "123456789",
  "cf_order_id": "cashfree-order-id",
  "created_at": "2024-01-01T00:00:00Z"
}
\`\`\`

## Order Schema

Orders are stored in Sanity with the following structure:

\`\`\`javascript
{
  _type: "order",
  orderNumber: "ORD1703001234567ABC",
  clerkId: "user-clerk-id",
  status: "payment_confirmed", // pending, payment_confirmed, processing, shipped, delivered, cancelled, failed
  items: [
    {
      productId: "product-123",
      productName: "T-Shirt",
      price: 999,
      quantity: 1,
      size: "M",
      color: "Blue"
    }
  ],
  totalAmount: 999,
  shippingAddress: {
    fullName: "John Doe",
    phone: "+919876543210",
    addressLine1: "123 Main St",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400001",
    country: "India"
  },
  payment: {
    gateway: "cashfree",
    status: "success", // pending, success, failed, cancelled
    transactionId: "ORD1703001234567ABC",
    paymentId: "123456789",
    orderId: "cashfree-order-id",
    paidAt: "2024-01-01T00:00:00Z"
  },
  shipping: {
    shiprocketOrderId: null,
    shiprocketShipmentId: null,
    trackingNumber: null,
    carrier: null,
    shippedAt: null
  },
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z"
}
\`\`\`

## Cart Clearing

After successful payment:
1. Local cart is cleared from localStorage
2. Saved cart is cleared from Sanity user document
3. This ensures the user doesn't see old cart items on next sign-in

## Error Handling

### Common Errors

1. **Missing Credentials**: Returns 500 with "Payment gateway not configured"
2. **Invalid Cart**: Returns 400 with "Cart is empty"
3. **Invalid Address**: Returns 400 with "Shipping address is required"
4. **API Failure**: Returns 500 with error message from Cashfree

### Webhook Failures

- Non-critical failures are logged but don't crash the application
- Order status remains "pending" if webhook fails
- Admin can manually update order status in Sanity

## Testing

### Test Credentials

App ID: `TEST11008444f6c4bbddd17fc663cb4144480011`
Secret Key: `cfsk_ma_test_bed54e624bf43e3710226ee52004fab5_453d272e`

### Test Payment

Use Cashfree test cards:
- Visa: 4111 1111 1111 1111
- Mastercard: 5555 5555 5555 4444
- OTP: 123456

### Webhook Testing

To test webhook locally, use ngrok or similar tunneling service and update the webhook URL in Cashfree dashboard.

## Deployment Checklist

- [ ] Update environment variables in Vercel
- [ ] Verify Cashfree webhook URL is set correctly
- [ ] Test payment flow end-to-end
- [ ] Verify order creation in Sanity
- [ ] Test webhook delivery
- [ ] Monitor logs for any errors
- [ ] Set up alerts for payment failures

## Future Improvements

1. Implement payment retry logic
2. Add SMS/Email notifications after payment
3. Integrate with Shiprocket for automatic order shipment
4. Add refund handling
5. Implement payment analytics
6. Add support for multiple payment gateways

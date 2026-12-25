# Step 2: The Payment Phase (Frontend → Cashfree)

## Overview
Step 2 handles the user payment interaction with the Cashfree payment gateway. The flow involves loading the Cashfree SDK, triggering the payment modal, and handling user input for test payments.

## Implementation Details

### 1. Frontend - CashfreePayment Component (`/components/cashfree-payment.tsx`)

**Key Features:**
- **Dynamic SDK Loading**: Loads `https://sdk.cashfree.com/js/cashfree.js` on component mount
- **Sandbox Mode**: Uses sandbox environment for TEST credentials (starting with "TEST")
- **Loading States**: Shows "Loading Payment Gateway..." while SDK loads
- **Error Handling**: Graceful error messages if SDK fails to load

**Component Props:**
\`\`\`typescript
interface CashfreePaymentProps {
  orderId: string           // Sanity order ID (e.g., ORD1234567890ABC)
  sessionId: string         // Cashfree payment session ID
  redirectUrl: string       // Not used with SDK modal (kept for compatibility)
  onSuccess?: () => void    // Called when payment succeeds
  onError?: (error: string) => void  // Called on payment error
}
\`\`\`

### 2. User Payment Flow

#### For Test Payments:
1. **User clicks "Proceed to Payment"** → CashfreePayment component renders
2. **SDK loads** → "Proceed to Payment" button becomes active
3. **User clicks button** → Cashfree modal opens (sandbox mode)
4. **Test Payment Entry:**
   - **Test UPI**: Enter `test@upi` as UPI ID
   - **Test Card**: Use any test card (e.g., 4111111111111111)
   - **OTP**: Enter any 6 digits
5. **Click "Simulate Success"** → Payment succeeds
6. **Modal closes** → User redirected to `/payment/success?orderId=ORD_123`

### 3. Return URL Flow

The `return_url` is set in the Cashfree initiate API (`/app/api/checkout/cashfree/initiate/route.ts`):

\`\`\`javascript
order_meta: {
  return_url: `${APP_URL}/payment/success?orderId=${orderId}`,
  notify_url: `${APP_URL}/api/checkout/cashfree/webhook`,
}
\`\`\`

After successful payment:
- Cashfree automatically redirects to `/payment/success?orderId=ORD_123`
- Success page displays order confirmation
- Cart is automatically cleared on success

### 4. SDK Configuration

\`\`\`javascript
const cashfree = new window.Cashfree({
  mode: 'sandbox', // Use for TEST credentials
})
cashfree.redirect() // Opens payment modal
\`\`\`

**Mode Options:**
- `sandbox` - For testing with TEST credentials
- `production` - For live credentials

### 5. Error Scenarios

| Scenario | Handling |
|----------|----------|
| SDK fails to load | Show error message, offer retry button |
| Session ID invalid | Show error from Cashfree API |
| User cancels payment | Modal closes, user stays on checkout page |
| Network error | Cashfree shows error, user can retry |

## Testing Step 2

### Prerequisites
- ✅ Step 1 complete: Order created in Sanity with correct order number
- ✅ Payment session ID received from Cashfree API
- ✅ TEST credentials configured (CASHFREE_APP_ID starts with "TEST")

### Test Steps
1. Navigate to checkout page
2. Fill in shipping address and phone number
3. Click "Proceed to Payment"
4. In Cashfree modal, enter test payment details
5. Click "Simulate Success"
6. Verify redirect to `/payment/success?orderId=ORD_XXX`

### Test Payment Details

**UPI Test:**
- UPI ID: `test@upi`
- OTP: Any 6 digits

**Card Test:**
- Card Number: `4111111111111111`
- Expiry: Any future date
- CVV: Any 3 digits
- OTP: Any 6 digits

## Files Modified

- `/components/cashfree-payment.tsx` - Implements SDK modal integration
- `/app/checkout/page.tsx` - Updated to pass orderId to success page
- `/app/api/checkout/cashfree/initiate/route.ts` - Provides session ID and return URL

## Next Steps

→ **Step 3**: The Webhook Phase - Cashfree sends payment confirmation to webhook

# Complete Payment Flow Testing Guide

## Overview
This document provides a step-by-step testing checklist for the complete Cashfree payment integration (Steps 1-5).

## Test Flow: Cart → Payment → Verification → Success

### Phase 1: Cart to Order Creation (Step 1)

**Test Case 1.1: Create Sanity Order**
- [ ] Add items to cart
- [ ] Navigate to `/checkout`
- [ ] Select a delivery address (or add new one)
- [ ] Enter phone number
- [ ] Click "Proceed to Payment"
- [ ] **Expected**: `POST /api/checkout/create-order` returns 200 with:
  - `orderNumber` (format: `ORD${timestamp}${random}`)
  - Order created in Sanity with `status: 'pending'`
  - All items saved in order

**Verify in Sanity**:
\`\`\`
Go to Sanity Studio → Orders
Check latest order:
- ✓ orderNumber populated
- ✓ status = "pending"
- ✓ items array matches cart
- ✓ shippingAddress filled correctly
- ✓ totalAmount correct
- ✓ payment.status = "pending"
\`\`\`

**Test Case 1.2: Initiate Cashfree Session**
- [ ] After order created, checkout shows loading spinner
- [ ] `POST /api/checkout/cashfree/initiate` called with `orderNumber`
- [ ] **Expected**: Returns 200 with:
  - `sessionId` (Cashfree session)
  - `orderId` (should match Sanity `orderNumber`)
  - `redirectUrl` (for success page)

**Verify**:
- [ ] Both create-order and initiate use same `orderNumber`
- [ ] No duplicate orders in Sanity

---

### Phase 2: Payment Modal (Step 2)

**Test Case 2.1: Load Cashfree SDK**
- [ ] Button changes from "Proceed to Payment" to "Proceed to Payment" (enabled)
- [ ] SDK loads from `https://sdk.cashfree.com/js/cashfree.js`
- [ ] **Check Console**: `[v0] Cashfree SDK loaded successfully`

**Test Case 2.2: Open Payment Modal**
- [ ] Click "Proceed to Payment" button
- [ ] Cashfree modal/redirect initiated
- [ ] Mode is "sandbox" (check console logs)
- [ ] **Console shows**: `[v0] Cashfree instance created, redirecting to payment page`

**Test Case 2.3: Simulate Payment**
- [ ] **For UPI**: Use test UPI `test@upi`
- [ ] **For Card**: Use test card:
  - Number: `4111 1111 1111 1111`
  - Expiry: Any future date (e.g., 12/28)
  - CVV: Any 3 digits (e.g., 123)
  - OTP: `1234` (if prompted)
- [ ] Click "Simulate Success" / Complete payment
- [ ] **Expected**: Redirect to `/payment/success?orderId=ORD_123`

---

### Phase 3: Payment Verification (Step 3)

**Test Case 3.1: Verify Payment on Success Page**
- [ ] User lands on `/payment/success?orderId=ORD_123`
- [ ] Page shows spinner with "Verifying Payment"
- [ ] **Console shows**: `[v0] Starting payment verification for order: ORD_123`
- [ ] `GET /api/payment/verify-payment?orderId=ORD_123` called

**Verify Endpoint Logic**:
- [ ] Backend calls Cashfree API to check order status
- [ ] Sanity order found by `orderNumber`
- [ ] Order status updates based on Cashfree response

**Test Case 3.2: Successful Verification**
- [ ] **Console shows**: `[v0] Payment verification result: { verified: true, status: 'success', ... }`
- [ ] Spinner disappears
- [ ] Success page displays with:
  - ✓ Green checkmark (animated)
  - ✓ "Thank You!" heading
  - ✓ Order confirmation number visible
  - ✓ Email confirmation notice
  - ✓ "View My Orders" and "Continue Shopping" buttons

**Verify in Sanity**:
\`\`\`
Order status should be: "payment_confirmed"
payment object should have:
- status: "success"
- paymentId: [Cashfree cf_payment_id]
- paidAt: [current timestamp]
- transactionId: [populated]
\`\`\`

---

### Phase 4: Post-Payment Cleanup (Step 4)

**Test Case 4.1: Cart Cleared**
- [ ] On success page, if verification succeeds:
  - ✓ `clearCart()` called
  - ✓ `clearSavedCart()` called
  - ✓ **Console shows**: `[v0] Cart cleared`
  
**Verify**:
- [ ] Navigate to `/cart` → should be empty
- [ ] Local storage cleared: `localStorage.getItem('cart') === null`
- [ ] If user has Sanity saved cart, it's cleared

**Test Case 4.2: Confetti Animation**
- [ ] Success page displays colorful confetti falling
- [ ] Animation lasts ~2-3 seconds
- [ ] After animation, confetti cleans up (no memory leaks)

**Test Case 4.3: Email Notification**
- [ ] **Placeholder**: Email sending is implemented but requires email service setup
- [ ] Webhook will trigger email on payment success
- [ ] Check console: `[v0] Sending order confirmation email to: [email]`

---

### Phase 5: Webhook Failsafe (Step 5)

**Test Case 5.1: Webhook Signature Verification**
- [ ] Cashfree sends `POST /api/checkout/cashfree/webhook`
- [ ] Includes `x-cashfree-signature` header
- [ ] **Console shows**: `[v0] Verifying webhook signature`
- [ ] Invalid signatures rejected with 401

**Verify in Sanity**:
\`\`\`
Order created via webhook should have:
- status: "payment_confirmed"
- updatedAt: [webhook timestamp]
- payment fields populated
\`\`\`

**Test Case 5.2: Webhook Order Updates**
- [ ] If payment successful: Order status → "payment_confirmed"
- [ ] If payment failed: Order status → "failed"
- [ ] If payment cancelled: Order status → "failed"

**Test Case 5.3: Webhook Redundancy**
- [ ] Even if `/success` page doesn't load (browser closes)
- [ ] Webhook still updates Sanity order to "payment_confirmed"
- [ ] Ledger is always accurate

---

## Common Test Scenarios

### Scenario A: Happy Path (Complete Success)
1. ✓ Add items → Cart
2. ✓ Checkout → Address selected → Phone entered
3. ✓ Proceed → Order created (pending) → Session initiated
4. ✓ Pay → Success page
5. ✓ Verification succeeds → Status updated to "payment_confirmed"
6. ✓ Cart cleared → Confetti shown → Receipt displayed
7. ✓ Check email confirmation

**Expected Result**: Order in Sanity with status "payment_confirmed", cart empty, success page displayed

### Scenario B: Browser Close During Redirect
1. ✓ Steps 1-3 same as Scenario A
4. ✗ User closes browser after payment but before reaching `/success`
5. ✓ Webhook still fires from Cashfree
6. ✓ Webhook updates Sanity order to "payment_confirmed"

**Expected Result**: Order correctly marked as paid even though user never saw success page

### Scenario C: Invalid Payment
1. ✓ Steps 1-3 same as Scenario A
4. ✗ Payment fails in modal (e.g., insufficient funds)
5. ✓ Cashfree redirects back to checkout or error
6. ✓ Webhook marks order as "failed"
7. ✓ Success page shows error state with "Try Again" button

**Expected Result**: Order in Sanity with status "failed", cart remains intact

### Scenario D: Duplicate Payment Attempts
1. ✓ First payment succeeds
2. ✓ Cart cleared, order marked "payment_confirmed"
3. User clicks "Proceed to Payment" again
4. ✓ New order created (different orderNumber)
5. ✓ No duplicate charges

**Expected Result**: Two separate orders in Sanity, only one "payment_confirmed"

---

## Debugging Checklist

If tests fail, check:

- [ ] **Console Logs**: Search for `[v0]` prefix to find all debug logs
- [ ] **Network Tab**: Check `/api/checkout/create-order`, `/api/checkout/cashfree/initiate`, `/api/payment/verify-payment`
- [ ] **Sanity Studio**: Verify order documents exist with correct data
- [ ] **Cashfree Dashboard**: Check test/sandbox mode is enabled
- [ ] **Environment Variables**: Verify `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY`, `SANITY_API_WRITE_TOKEN`
- [ ] **Browser Console**: Look for JavaScript errors or CORS issues
- [ ] **Network Error**: Check browser dev tools Network tab for failed requests

---

## Success Criteria

All tests pass when:

✓ Step 1: Sanity order created with correct orderNumber  
✓ Step 2: Cashfree modal opens and accepts test payment  
✓ Step 3: Backend verifies payment with Cashfree API  
✓ Step 4: Cart cleared and confetti displayed on success  
✓ Step 5: Webhook updates order even if user doesn't reach success page  

**Final Result**: Complete, secure, reliable payment flow with triple redundancy (frontend verification + webhook + manual verification possible via dashboard).

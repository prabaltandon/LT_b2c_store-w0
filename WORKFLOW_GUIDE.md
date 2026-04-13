# Invoice Email Integration - Visual Workflow Guide

## 1. Complete Payment → Email Workflow

\`\`\`
┌──────────────────────────────────────────────────────────────────┐
│                    CUSTOMER CHECKOUT                             │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. Add items to cart                                           │
│  2. Proceed to checkout                                         │
│  3. Enter shipping address                                      │
│  4. Click "Pay Now"                                             │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
                               ↓
┌──────────────────────────────────────────────────────────────────┐
│                   CASHFREE PAYMENT GATEWAY                       │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. Customer enters payment details                             │
│  2. Payment processed                                           │
│  3. Cashfree returns payment status                             │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
                               ↓
┌──────────────────────────────────────────────────────────────────┐
│             GET /api/payment/verify-payment?orderId=...         │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  STEP 1: Verify Cashfree Payment Status ✓                      │
│  ├─ Query Cashfree API with order ID                           │
│  ├─ Check payment_status = "SUCCESS"                           │
│  └─ Return order details                                        │
│                                                                  │
│  STEP 2: Update Order in Sanity ✓                              │
│  ├─ Set status = "payment_confirmed"                           │
│  ├─ Record payment.status = "success"                          │
│  └─ Save payment.paidAt timestamp                              │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
                               ↓
┌──────────────────────────────────────────────────────────────────┐
│                   CREATE ZOHO INVOICE                            │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  STEP 3: Create/Get Customer in Zoho ✓                         │
│  ├─ Search Zoho for customer by email                          │
│  ├─ If exists: return customer_id                              │
│  └─ If not: create new customer with address                   │
│                                                                  │
│  STEP 4: Create Invoice in Zoho ✓                              │
│  ├─ Format line items (product name, qty, price)               │
│  ├─ Add tax and shipping charges                               │
│  ├─ POST to Zoho /invoices endpoint                            │
│  └─ Receive invoice_id, invoice_number, invoice_url            │
│                                                                  │
│  STEP 5: Generate Invoice Share Link ✓                         │
│  ├─ Call Zoho API to generate share URL                        │
│  ├─ Handle errors gracefully                                   │
│  └─ Return invoice portal link                                 │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
                               ↓
┌──────────────────────────────────────────────────────────────────┐
│                   PREPARE EMAIL CONTENT                          │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  STEP 6: Build Email Data Object ✓                             │
│  ├─ Order number and date                                      │
│  ├─ Customer name                                              │
│  ├─ Itemized products with prices                              │
│  ├─ Subtotal, tax, shipping, total                             │
│  ├─ Shipping address                                           │
│  └─ Invoice download link (from Zoho)                          │
│                                                                  │
│  STEP 7: Generate HTML Email ✓                                 │
│  ├─ Create responsive HTML template                            │
│  ├─ Style invoice button with gradient                         │
│  ├─ Format order details nicely                                │
│  └─ Add logo, footer, support info                             │
│                                                                  │
│  STEP 8: Generate Plain Text Email ✓                           │
│  └─ Plain text fallback for old email clients                  │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
                               ↓
┌──────────────────────────────────────────────────────────────────┐
│                   SEND EMAIL VIA AWS SES                         │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  STEP 9: Send Email ✓                                          │
│  ├─ Initialize AWS SES client                                  │
│  ├─ Build SendEmailCommand                                     │
│  ├─ Set from: noreply@lagorithreads.co.in                      │
│  ├─ Set to: customer@example.com                               │
│  ├─ Include HTML and text versions                             │
│  ├─ Send command                                               │
│  └─ Return MessageId                                           │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
                               ↓
┌──────────────────────────────────────────────────────────────────┐
│                   SAVE INVOICE DETAILS                           │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  STEP 10: Update Order in Sanity ✓                             │
│  ├─ zohoInvoiceId: "987654321"                                 │
│  ├─ zohoInvoiceNumber: "INV-001"                               │
│  ├─ zohoInvoiceUrl: "https://books.zoho.com/..."              │
│  └─ invoiceShareLink: "https://books.zoho.com/portal/..."      │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
                               ↓
┌──────────────────────────────────────────────────────────────────┐
│                   CUSTOMER RECEIVES EMAIL                        │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  From: noreply@lagorithreads.co.in                     │    │
│  │  Subject: Order Confirmation - ORD-123456             │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │                                                        │    │
│  │             ✓ ORDER CONFIRMED ✓                       │    │
│  │        Thank you for your purchase!                   │    │
│  │                                                        │    │
│  │ Order #ORD-123456                                     │    │
│  │ Ordered on: April 5, 2025                             │    │
│  │                                                        │    │
│  │ Product 1 (T-Shirt)           x1    ₹499.00          │    │
│  │ Product 2 (Jeans)             x2    ₹1,299.00        │    │
│  │                                                        │    │
│  │ Subtotal:                           ₹3,097.00        │    │
│  │ Tax:                                ₹558.00          │    │
│  │ Shipping:                           ₹100.00          │    │
│  │ ─────────────────────────────────────────────────    │    │
│  │ TOTAL:                              ₹3,755.00        │    │
│  │                                                        │    │
│  │           [⬇️ DOWNLOAD INVOICE]                      │    │
│  │                                                        │    │
│  │ SHIPPING ADDRESS:                                     │    │
│  │ John Doe                                              │    │
│  │ 123 Main Street                                       │    │
│  │ Mumbai, Maharashtra 400001, India                     │    │
│  │                                                        │    │
│  │ Need help? Reply to this email.                       │    │
│  │                                                        │    │
│  │ © 2025 Lagorithreads                                  │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  Customer clicks "DOWNLOAD INVOICE"                            │
│           ↓                                                      │
│  Opens Zoho invoice in browser                                  │
│  Can download PDF, view details, print                         │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
\`\`\`

## 2. File Structure

\`\`\`
PROJECT ROOT
│
├── lib/
│   ├── email-templates.ts          ← NEW: Email HTML/text generators
│   │   ├── generateOrderConfirmationEmailHTML()
│   │   └── generateOrderConfirmationEmailText()
│   │
│   ├── ses-service.ts               ← NEW: AWS SES email service
│   │   ├── getSESClient()
│   │   ├── sendEmailViaSES()
│   │   └── sendOrderConfirmationEmail()
│   │
│   └── zoho-service.ts              ← MODIFIED: Added invoice link generation
│       ├── getZohoClient()
│       ├── createOrGetZohoCustomer()
│       ├── createZohoInvoice()
│       ├── sendZohoInvoice()
│       ├── getZohoInvoicePDF()
│       └── generateZohoInvoiceShareLink() ← NEW
│
├── app/api/payment/
│   └── verify-payment/
│       └── route.ts                 ← MODIFIED: Complete invoice & email workflow
│           ├── Verify payment with Cashfree
│           ├── Update order in Sanity
│           ├── Create Zoho invoice
│           ├── Generate invoice link
│           ├── Prepare email content
│           ├── Send via AWS SES
│           └── Update order with invoice details
│
├── INVOICE_EMAIL_IMPLEMENTATION.md  ← NEW: Detailed technical docs
├── IMPLEMENTATION_SUMMARY.md        ← NEW: Implementation summary
│
└── AWS_SES_SETUP.md                 ← Existing AWS SES guide
\`\`\`

## 3. Data Model: Order Schema in Sanity

\`\`\`typescript
{
  _type: "order",
  _id: "order-123...",
  
  // Basic Info
  orderNumber: "ORD-123456",
  clerkId: "user-xyz...",
  status: "payment_confirmed",
  createdAt: "2025-04-05T10:30:00Z",
  updatedAt: "2025-04-05T10:30:05Z",
  
  // Customer Info
  customerName: "John Doe",
  customerEmail: "john@example.com",
  phone: "+91-9999999999",
  
  // Order Items
  items: [
    {
      productId: "prod-1",
      productName: "T-Shirt Blue",
      productSku: "TSB-001",
      quantity: 1,
      price: 49900        // in paise
    },
    {
      productId: "prod-2",
      productName: "Jeans Dark",
      productSku: "JD-002",
      quantity: 2,
      price: 129900       // in paise each
    }
  ],
  
  // Pricing
  subtotalAmount: 309700,    // in paise
  taxAmount: 55800,          // in paise
  shippingCharge: 10000,     // in paise
  totalAmount: 375500,       // in paise
  
  // Shipping Address
  shippingAddress: {
    name: "John Doe",
    address: "123 Main Street",
    city: "Mumbai",
    state: "Maharashtra",
    postalCode: "400001",
    country: "India"
  },
  
  // Payment Info
  payment: {
    gateway: "cashfree",
    status: "success",
    paymentId: "cf-payment-123...",
    orderId: "cashfree-order-123...",
    transactionId: "txn-123...",
    paidAt: "2025-04-05T10:29:00Z",
    verifiedAt: "2025-04-05T10:29:30Z"
  },
  
  // NEW: Invoice Info
  zohoInvoiceId: "987654321",
  zohoInvoiceNumber: "INV-001",
  zohoInvoiceUrl: "https://books.zoho.com/...",
  invoiceShareLink: "https://books.zoho.com/portal/..."
}
\`\`\`

## 4. Environment Variables

\`\`\`bash
# AWS SES Configuration
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=us-east-1
AWS_SES_FROM_EMAIL=noreply@lagorithreads.co.in

# Zoho Configuration (already exists)
ZOHO_CLIENT_ID=...
ZOHO_CLIENT_SECRET=...
ZOHO_REFRESH_TOKEN=...
ZOHO_ORGANIZATION_ID=...

# Cashfree Configuration (already exists)
CASHFREE_APP_ID=TEST...
CASHFREE_SECRET_KEY=...

# Other (already exists)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=...
CLERK_SECRET_KEY=...
NEXT_PUBLIC_SANITY_PROJECT_ID=...
NEXT_PUBLIC_SANITY_DATASET=...
SANITY_API_READ_TOKEN=...
SANITY_API_WRITE_TOKEN=...
\`\`\`

## 5. Error Handling Decision Tree

\`\`\`
Payment Verification Triggered
         ↓
Payment Status = SUCCESS?
    ├─ NO  → Return failed status
    └─ YES ↓
    
Update Order Status
         ↓
    ✓ Order marked as payment_confirmed
         ↓
Create Zoho Invoice
    ├─ FAILS → Log error, continue
    │         Invoice link = empty
    │         Email sent without link
    └─ SUCCESS ↓
         ✓ Invoice created
         ↓
Generate Share Link
    ├─ FAILS → Log error, use fallback URL
    │         Invoice link = fallback
    │         Email sent with fallback
    └─ SUCCESS ↓
         ✓ Share link generated
         ↓
Prepare & Send Email
    ├─ FAILS → Log error, continue
    │         Order already confirmed
    │         User can access invoice in Zoho
    └─ SUCCESS ↓
         ✓ Email sent successfully
         ↓
Update Order with Invoice ID
         ↓
    ✓ Order has invoice reference
         ↓
Return Success Response
\`\`\`

## 6. Performance Notes

\`\`\`
Timeline for Complete Workflow
├─ Payment Verification: ~500ms
├─ Sanity Update: ~300ms
├─ Zoho Invoice Creation: ~2-3 seconds
├─ Invoice Link Generation: ~500ms
├─ Email Preparation: ~100ms
├─ AWS SES Send: ~200ms
├─ Sanity Update with Invoice: ~300ms
└─ Total (blocking): ~4-5 seconds
   
Non-blocking Operations:
└─ Email delivery to customer: 1-5 minutes (asynchronous)
\`\`\`

## 7. Testing Commands

\`\`\`bash
# Test AWS SES Configuration
aws ses get-account-sending-enabled --region us-east-1

# List verified emails in SES
aws ses list-verified-email-addresses --region us-east-1

# Send test email (CLI)
aws ses send-email \
  --from noreply@lagorithreads.co.in \
  --to test@example.com \
  --subject "Test Email" \
  --text "This is a test" \
  --region us-east-1

# Check SES Send Statistics
aws ses get-send-statistics --region us-east-1
\`\`\`

## 8. Success Metrics

Monitor these metrics to ensure everything is working:

\`\`\`
✓ Email Delivery Rate
  - Target: >95%
  - Track in AWS SES console
  
✓ Invoice Link Click Rate
  - Indicates customer interest
  - Track with Google Analytics
  
✓ Email Bounce Rate
  - Target: <2%
  - Review bounces in SES dashboard
  
✓ Customer Complaints
  - Target: 0.1%
  - Monitor SES complaint notifications
  
✓ Invoice Download Rate
  - Indicates PDF usage
  - Check Zoho analytics
\`\`\`

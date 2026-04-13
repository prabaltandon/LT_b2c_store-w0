# Invoice PDF Email Integration via AWS SES

## Overview
This implementation sends beautiful order confirmation emails with invoice download links via AWS SES after Cashfree payment verification. The invoice is created in Zoho and a share link is generated for customers to access/download their invoice.

## Architecture

### Flow Diagram
\`\`\`
1. Cashfree Payment Successful
   ↓
2. GET /api/payment/verify-payment triggered
   ↓
3. Order Status → payment_confirmed in Sanity
   ↓
4. Create Invoice in Zoho Books
   ↓
5. Generate Zoho Invoice Share Link
   ↓
6. Prepare Email Content (HTML + Text)
   ↓
7. Send Email via AWS SES with Invoice Link
   ↓
8. Customer receives email with "Download Invoice" button
\`\`\`

## Components

### 1. Email Template (`/lib/email-templates.ts`)
Creates beautiful, responsive HTML and plain text email templates.

**Functions:**
- `generateOrderConfirmationEmailHTML(content)` - Creates styled HTML email with:
  - Order header with confirmation message
  - Itemized product list with quantities and prices
  - Order summary (subtotal, tax, shipping, total)
  - **Beautiful "Download Invoice" button** with gradient styling
  - Shipping address block
  - Support information
  - Professional footer

- `generateOrderConfirmationEmailText(content)` - Creates plain text fallback

**Input Interface (`OrderEmailContent`):**
\`\`\`typescript
{
  orderNumber: string
  customerName: string
  orderDate: string
  items: Array<{ productName, quantity, price }>
  subtotal: number
  taxAmount?: number
  shippingCharge?: number
  totalAmount: number
  shippingAddress: { name, address, city, state, postalCode, country }
  invoiceDownloadLink: string
}
\`\`\`

### 2. AWS SES Service (`/lib/ses-service.ts`)
Handles all AWS SES email sending operations.

**Functions:**
- `getSESClient()` - Initializes AWS SES client with credentials
- `sendEmailViaSES(options)` - Core function to send emails via AWS SES
  - Validates credentials and recipient email
  - Creates SendEmailCommand with HTML and text versions
  - Returns MessageId on success
  
- `sendOrderConfirmationEmail()` - Wrapper for order confirmation emails

**Environment Variables Required:**
\`\`\`
AWS_ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY
AWS_REGION (default: us-east-1)
AWS_SES_FROM_EMAIL (default: noreply@lagorithreads.co.in)
\`\`\`

### 3. Zoho Service Enhancement (`/lib/zoho-service.ts`)
Added invoice share link generation.

**New Function:**
- `generateZohoInvoiceShareLink(invoiceId)` - Generates shareable link for Zoho invoice
  - Makes API call to Zoho Books to generate share URL
  - Returns invoice URL or fallback portal link
  - Includes error handling with fallback URL

### 4. Payment Verification Flow (`/app/api/payment/verify-payment/route.ts`)
Updated to handle complete invoice and email workflow.

**Updated Process:**
1. Verify payment with Cashfree ✓
2. Update order status to `payment_confirmed` in Sanity ✓
3. **NEW:** Create invoice in Zoho Books
4. **NEW:** Generate invoice share link
5. **NEW:** Prepare beautiful email content with invoice link
6. **NEW:** Send email via AWS SES
7. Update order with invoice ID and share link
8. Error handling ensures order confirms even if email/invoice fails

## Implementation Details

### Email Content Structure
\`\`\`typescript
const emailContent = {
  orderNumber: 'ORD-123456',
  customerName: 'John Doe',
  orderDate: '2025-04-05T10:30:00Z',
  items: [
    { productName: 'T-Shirt', quantity: 1, price: 499 },
    { productName: 'Jeans', quantity: 2, price: 1299 }
  ],
  subtotal: 3097,
  taxAmount: 558,
  shippingCharge: 100,
  totalAmount: 3755,
  shippingAddress: {
    name: 'John Doe',
    address: '123 Main St',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400001',
    country: 'India'
  },
  invoiceDownloadLink: 'https://books.zoho.com/portal/lagorithreads/invoices/12345'
}
\`\`\`

### Payment Verification Logic
\`\`\`javascript
// After Cashfree payment verified
if (isPaymentConfirmed) {
  // 1. Update order status
  await sanityWriteClient.patch(order._id).set({status: 'payment_confirmed'}).commit()
  
  // 2. Create Zoho invoice
  const invoice = await createZohoInvoice({...})
  
  // 3. Generate share link
  const link = await generateZohoInvoiceShareLink(invoice.invoice_id)
  
  // 4. Prepare email
  const htmlBody = generateOrderConfirmationEmailHTML({...invoiceDownloadLink: link})
  const textBody = generateOrderConfirmationEmailText({...})
  
  // 5. Send via AWS SES
  await sendEmailViaSES({
    to: customerEmail,
    subject: `Order Confirmation - ${orderNumber}`,
    htmlBody,
    textBody
  })
  
  // 6. Update order with invoice details
  await sanityWriteClient.patch(order._id).set({
    zohoInvoiceId: invoice.invoice_id,
    invoiceShareLink: link
  }).commit()
}
\`\`\`

## Error Handling

The implementation has multi-layer error handling:

1. **Invoice Creation Fails** → Order still confirms, email sent without invoice link
2. **Share Link Generation Fails** → Uses fallback Zoho portal URL
3. **Email Send Fails** → Order confirms successfully, user can manually check invoice in Zoho
4. **All operations logged** → Console logs for debugging in production

\`\`\`javascript
try {
  // Create invoice
} catch (zohoError) {
  console.error('Failed to create invoice:', zohoError)
  // Continue - order already confirmed
}

try {
  // Generate link
} catch (linkError) {
  console.error('Error generating link:', linkError)
  invoiceShareLink = fallbackUrl // Use fallback
}

try {
  // Send email
} catch (emailError) {
  console.error('Error sending email:', emailError)
  // Don't fail payment - order confirmed successfully
}
\`\`\`

## Email Design Features

The HTML email includes:
- **Responsive Design** - Works on mobile, tablet, desktop
- **Color-Coded Invoice Button** - Purple gradient button stands out
- **Professional Layout** - Clean, structured sections
- **All Order Details** - Items, pricing, shipping address
- **Fallback Text Version** - For email clients that don't support HTML
- **Security** - Zoho invoice link requires proper access

### Invoice Button Design
\`\`\`html
<a href="[invoice_link]" style="
  display: inline-block; 
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 14px 32px;
  border-radius: 6px;
  text-decoration: none;
  font-size: 15px;
  font-weight: 600;
  transition: all 0.3s ease;
">
  ⬇️ Download Invoice
</a>
\`\`\`

## Testing

### Test Order Flow
1. Add items to cart
2. Proceed to checkout
3. Enter test payment details (use Cashfree sandbox)
4. Complete payment
5. `/api/payment/verify-payment` triggered
6. Invoice created in Zoho
7. Email sent to customer with invoice link

### Verify Email Sending
1. Check AWS SES Send Statistics dashboard
2. Look for MessageId in console logs
3. Check customer email inbox (may be in spam initially)
4. Verify invoice link is clickable

### Troubleshooting
- **Email not received**: Check AWS SES verified email address and sandbox mode limits
- **Invoice link broken**: Verify Zoho API permissions and generate new share link
- **Missing email content**: Check that order has all required fields (items, address, etc.)

## Files Modified/Created

### Created
- `/lib/email-templates.ts` - Email HTML/text generators
- `/lib/ses-service.ts` - AWS SES email service

### Modified
- `/lib/zoho-service.ts` - Added `generateZohoInvoiceShareLink()`
- `/app/api/payment/verify-payment/route.ts` - Updated payment flow to include invoice and email

## Dependencies

AWS SDK (already in project):
\`\`\`json
{
  "@aws-sdk/client-ses": "^3.x"
}
\`\`\`

## Environment Variables Required

Already configured in project, but verify these are set:
\`\`\`
AWS_ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY
AWS_REGION
AWS_SES_FROM_EMAIL
ZOHO_CLIENT_ID
ZOHO_CLIENT_SECRET
ZOHO_REFRESH_TOKEN
ZOHO_ORGANIZATION_ID
\`\`\`

## Next Steps

1. **Deploy to production** with all environment variables set
2. **Exit AWS SES Sandbox Mode** for unrestricted email sending
3. **Monitor email delivery** in AWS SES dashboard
4. **Collect feedback** from customers on email design
5. **Add unsubscribe link** if sending promotional emails later

# Zoho Books Integration Setup Guide

This guide walks you through setting up Zoho Books for automatic invoice generation and sending.

## Prerequisites
- Active Zoho Books account (Free or paid plan)
- Admin access to Zoho Books

## Step 1: Create Zoho Books Organization

1. Go to https://books.zoho.com
2. Sign up or log in to your account
3. Create a new organization for your business
4. Note your **Organization ID** (visible in dashboard URL or settings)

## Step 2: Generate API Credentials

### Create OAuth Credentials:
1. Go to Zoho Developer Console: https://api-console.zoho.com
2. Click **"Create New Client"**
3. Select **Client Type: Server-based Applications**
4. Set **Client Name**: "Lagorithreads API"
5. Set **Redirect URI**: `https://your-domain.com/api/zoho/callback` (or `http://localhost:3000/api/zoho/callback` for development)
6. Click **Create**
7. Note the **Client ID** and **Client Secret**

## Step 3: Generate Refresh Token

1. In the Developer Console, select your application
2. Go to **Modules** section
3. Add scope: `books`
4. Generate an access token by visiting this URL (replace with your Client ID):
\`\`\`
https://accounts.zoho.com/oauth/v2/auth?
  response_type=code&
  client_id=YOUR_CLIENT_ID&
  scope=books&
  redirect_uri=http://localhost:3000/api/zoho/callback&
  access_type=offline
\`\`\`
5. You'll get an authorization code in the redirect URL
6. Exchange the code for refresh token using this cURL command:
\`\`\`bash
curl -X POST https://accounts.zoho.com/oauth/v2/token \
  -d "code=AUTHORIZATION_CODE" \
  -d "client_id=YOUR_CLIENT_ID" \
  -d "client_secret=YOUR_CLIENT_SECRET" \
  -d "redirect_uri=http://localhost:3000/api/zoho/callback" \
  -d "grant_type=authorization_code"
\`\`\`
7. The response will contain your **refresh_token** - save this securely

## Step 4: Add Environment Variables

Add the following to your `.env.local` file (development) and Vercel project settings (production):

\`\`\`env
ZOHO_CLIENT_ID=your_client_id
ZOHO_CLIENT_SECRET=your_client_secret
ZOHO_REFRESH_TOKEN=your_refresh_token
ZOHO_ORGANIZATION_ID=your_organization_id
\`\`\`

## Step 5: Verify Setup

Test the integration by completing a payment in your application:

1. Place a test order
2. Complete payment via Cashfree
3. Check the server logs for:
   \`\`\`
   [v0] Creating Zoho invoice for order: ORD123...
   [v0] Zoho customer created/retrieved: 123456789
   [v0] Zoho invoice created: INV-001
   [v0] Invoice email sent successfully with PDF attachment
   \`\`\`

4. Check customer email for invoice with PDF attachment
5. Go to Zoho Books dashboard → Invoices to verify invoice was created

## Step 6: Customize Invoice Template (Optional)

In Zoho Books:
1. Go to **Settings** → **Customize** → **Invoices**
2. Customize logo, colors, and layout
3. Add your company details and terms
4. Changes will apply to all generated invoices

## Invoice Flow

When a payment is confirmed:
1. ✅ Order confirmation email is sent
2. ✅ Customer is created/retrieved in Zoho
3. ✅ Invoice is generated with order items
4. ✅ Invoice PDF is downloaded
5. ✅ Invoice email with PDF is sent to customer
6. ✅ Invoice ID is saved in the order record

## Troubleshooting

### "Zoho credentials not configured" error
- Verify all environment variables are set correctly
- Check that ZOHO_REFRESH_TOKEN is not expired
- If expired, regenerate a new refresh token following Step 3

### "Failed to create Zoho customer" error
- Ensure customer email is valid
- Check that the organization ID is correct
- Verify API permissions include "contacts" scope

### Invoice PDF not sending
- Check AWS SES configuration
- Verify sender email is verified in AWS SES
- Check email logs in AWS SES console

### Missing invoice attachments in email
- Ensure `mimetext` package is installed
- Check server logs for attachment generation errors
- Verify AWS SES has permission to send attachments

## Production Checklist

Before going live:
- [ ] All environment variables are set in Vercel
- [ ] Zoho Books organization is set to production mode
- [ ] Invoice template is customized with your branding
- [ ] Test email is created and verified in AWS SES
- [ ] Invoice email templates are reviewed and approved
- [ ] All integrations (Cashfree, Zoho, AWS SES) are tested end-to-end

## API References

- Zoho Books API: https://www.zoho.com/books/api/v3/
- Zoho OAuth: https://www.zoho.com/accounts/protocol/oauth
- Zoho Developer Console: https://api-console.zoho.com

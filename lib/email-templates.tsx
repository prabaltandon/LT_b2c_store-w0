interface OrderEmailContent {
  orderNumber: string
  customerName: string
  orderDate: string
  items: Array<{
    productName: string
    quantity: number
    price: number
  }>
  subtotal: number
  taxAmount?: number
  shippingCharge?: number
  totalAmount: number
  shippingAddress: {
    name?: string
    address?: string
    city?: string
    state?: string
    postalCode?: string
    country?: string
  }
  invoiceDownloadLink: string
}

export function generateOrderConfirmationEmailHTML(content: OrderEmailContent): string {
  const itemsHTML = content.items
    .map(
      (item) => `
    <tr style="border-bottom: 1px solid #e5e7eb;">
      <td style="padding: 16px 0; color: #111827; font-size: 14px;">${item.productName}</td>
      <td style="padding: 16px 0; text-align: center; color: #111827; font-size: 14px;">x${item.quantity}</td>
      <td style="padding: 16px 0; text-align: right; color: #111827; font-size: 14px;">₹${(item.price).toFixed(2)}</td>
    </tr>
  `
    )
    .join('')

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif; background-color: #f9fafb; margin: 0; padding: 0;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; padding: 40px 0;">
    <tr>
      <td align="center">
        <table width="100%" style="max-width: 600px; background-color: white; border-radius: 8px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);">
          <!-- Header -->
          <tr style="background-color: #ffffff; border-bottom: 1px solid #e5e7eb;">
            <td style="padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #111827; font-size: 28px; font-weight: 600;">Order Confirmed</h1>
              <p style="margin: 8px 0 0 0; color: #6b7280; font-size: 14px;">Thank you for your purchase!</p>
            </td>
          </tr>

          <!-- Order Details -->
          <tr>
            <td style="padding: 30px;">
              <p style="margin: 0 0 20px 0; color: #111827; font-size: 16px; font-weight: 600;">
                Order #${content.orderNumber}
              </p>
              <p style="margin: 0 0 30px 0; color: #6b7280; font-size: 14px;">
                Ordered on: ${new Date(content.orderDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>

              <!-- Items Table -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 30px;">
                <tr style="border-bottom: 2px solid #e5e7eb; background-color: #f3f4f6;">
                  <th style="padding: 12px 0; text-align: left; color: #6b7280; font-size: 12px; font-weight: 600; text-transform: uppercase;">Product</th>
                  <th style="padding: 12px 0; text-align: center; color: #6b7280; font-size: 12px; font-weight: 600; text-transform: uppercase;">Qty</th>
                  <th style="padding: 12px 0; text-align: right; color: #6b7280; font-size: 12px; font-weight: 600; text-transform: uppercase;">Price</th>
                </tr>
                ${itemsHTML}
              </table>

              <!-- Summary -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 30px;">
                <tr>
                  <td style="text-align: right; padding: 8px 0; color: #6b7280; font-size: 14px;">Subtotal:</td>
                  <td style="text-align: right; padding: 8px 0 8px 20px; color: #111827; font-size: 14px; font-weight: 500; width: 100px;">₹${content.subtotal.toFixed(2)}</td>
                </tr>
                ${
                  content.taxAmount
                    ? `<tr>
                  <td style="text-align: right; padding: 8px 0; color: #6b7280; font-size: 14px;">Tax:</td>
                  <td style="text-align: right; padding: 8px 0 8px 20px; color: #111827; font-size: 14px; font-weight: 500;">₹${content.taxAmount.toFixed(2)}</td>
                </tr>`
                    : ''
                }
                ${
                  content.shippingCharge
                    ? `<tr>
                  <td style="text-align: right; padding: 8px 0; color: #6b7280; font-size: 14px;">Shipping:</td>
                  <td style="text-align: right; padding: 8px 0 8px 20px; color: #111827; font-size: 14px; font-weight: 500;">₹${content.shippingCharge.toFixed(2)}</td>
                </tr>`
                    : ''
                }
                <tr style="border-top: 2px solid #e5e7eb; padding-top: 12px;">
                  <td style="text-align: right; padding: 12px 0; color: #111827; font-size: 16px; font-weight: 600;">Total:</td>
                  <td style="text-align: right; padding: 12px 0 12px 20px; color: #111827; font-size: 16px; font-weight: 600; width: 100px;">₹${content.totalAmount.toFixed(2)}</td>
                </tr>
              </table>

              <!-- Invoice Button -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 30px;">
                <tr>
                  <td align="center">
                    <a href="${content.invoiceDownloadLink}" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 14px 32px; border-radius: 6px; text-decoration: none; font-size: 15px; font-weight: 600; transition: all 0.3s ease;" target="_blank">
                      ⬇️ Download Invoice
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Shipping Address -->
              <div style="background-color: #f9fafb; padding: 20px; border-radius: 6px; margin-bottom: 30px;">
                <p style="margin: 0 0 12px 0; color: #6b7280; font-size: 12px; font-weight: 600; text-transform: uppercase;">Shipping Address</p>
                <p style="margin: 0; color: #111827; font-size: 14px; line-height: 1.6;">
                  ${content.shippingAddress.name ? `${content.shippingAddress.name}<br>` : ''}
                  ${content.shippingAddress.address ? `${content.shippingAddress.address}<br>` : ''}
                  ${content.shippingAddress.city ? `${content.shippingAddress.city}, ` : ''}
                  ${content.shippingAddress.state ? `${content.shippingAddress.state} ` : ''}
                  ${content.shippingAddress.postalCode ? `${content.shippingAddress.postalCode}<br>` : ''}
                  ${content.shippingAddress.country ? content.shippingAddress.country : ''}
                </p>
              </div>

              <!-- Support Info -->
              <p style="margin: 0; color: #6b7280; font-size: 14px; line-height: 1.6;">
                If you have any questions about your order, please reply to this email or contact our support team.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr style="background-color: #f9fafb; border-top: 1px solid #e5e7eb;">
            <td style="padding: 30px; text-align: center;">
              <p style="margin: 0; color: #6b7280; font-size: 12px;">
                © 2025 Lagorithreads. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `
}

export function generateOrderConfirmationEmailText(content: OrderEmailContent): string {
  const itemsText = content.items
    .map((item) => `${item.productName} x${item.quantity} - ₹${item.price.toFixed(2)}`)
    .join('\n')

  return `
Order Confirmed

Order #${content.orderNumber}
Ordered on: ${new Date(content.orderDate).toLocaleDateString()}

ITEMS:
${itemsText}

SUMMARY:
Subtotal: ₹${content.subtotal.toFixed(2)}
${content.taxAmount ? `Tax: ₹${content.taxAmount.toFixed(2)}\n` : ''}
${content.shippingCharge ? `Shipping: ₹${content.shippingCharge.toFixed(2)}\n` : ''}
Total: ₹${content.totalAmount.toFixed(2)}

DOWNLOAD INVOICE:
${content.invoiceDownloadLink}

SHIPPING ADDRESS:
${content.shippingAddress.name ? `${content.shippingAddress.name}\n` : ''}
${content.shippingAddress.address ? `${content.shippingAddress.address}\n` : ''}
${content.shippingAddress.city ? `${content.shippingAddress.city}, ` : ''}
${content.shippingAddress.state ? `${content.shippingAddress.state} ` : ''}
${content.shippingAddress.postalCode ? `${content.shippingAddress.postalCode}\n` : ''}
${content.shippingAddress.country || ''}

If you have any questions, please reply to this email.

© 2025 Lagorithreads. All rights reserved.
  `.trim()
}

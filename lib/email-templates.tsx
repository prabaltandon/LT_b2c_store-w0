export interface OrderConfirmationEmailContent {
  orderNumber: string
  customerName: string
  orderDate: string
  items: Array<{
    productName: string
    quantity: number
    price: number
  }>
  subtotal: number
  taxAmount: number
  shippingCharge: number
  totalAmount: number
  shippingAddress: {
    name: string
    address: string
    city: string
    state: string
    postalCode: string
    country: string
  }
  invoiceDownloadLink: string
}

/**
 * Generate professional HTML email for order confirmation with invoice download button
 */
export function generateOrderConfirmationEmailHTML(
  content: OrderConfirmationEmailContent
): string {
  const { 
    orderNumber, 
    customerName, 
    orderDate, 
    items, 
    subtotal, 
    taxAmount, 
    shippingCharge, 
    totalAmount, 
    shippingAddress,
    invoiceDownloadLink 
  } = content

  const formattedDate = new Date(orderDate).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })

  const itemsHTML = items
    .map(
      (item) => `
    <tr style="border-bottom: 1px solid #e5e7eb;">
      <td style="padding: 12px 0; text-align: left; color: #1f2937;">${item.productName}</td>
      <td style="padding: 12px 0; text-align: center; color: #1f2937;">×${item.quantity}</td>
      <td style="padding: 12px 0; text-align: right; color: #1f2937;">₹${item.price.toFixed(2)}</td>
    </tr>
  `
    )
    .join('')

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
      line-height: 1.6;
      color: #1f2937;
      background: #f9fafb;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background: white;
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 40px 20px;
      text-align: center;
    }
    .header h1 {
      margin: 0;
      font-size: 28px;
      font-weight: 600;
    }
    .header p {
      margin: 10px 0 0 0;
      font-size: 14px;
      opacity: 0.9;
    }
    .content {
      padding: 40px 20px;
    }
    .section {
      margin-bottom: 30px;
    }
    .section-title {
      font-size: 16px;
      font-weight: 600;
      margin-bottom: 16px;
      color: #111827;
    }
    .order-details {
      background: #f3f4f6;
      padding: 16px;
      border-radius: 6px;
      font-size: 14px;
    }
    .order-details-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
    }
    .order-details-row:last-child {
      margin-bottom: 0;
    }
    .order-details-label {
      color: #6b7280;
    }
    .order-details-value {
      font-weight: 600;
      color: #1f2937;
    }
    .items-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 16px;
    }
    .items-table th {
      text-align: left;
      padding: 12px 0;
      border-bottom: 2px solid #e5e7eb;
      font-weight: 600;
      font-size: 13px;
      color: #6b7280;
    }
    .items-table th:nth-child(2),
    .items-table th:nth-child(3) {
      text-align: right;
    }
    .items-table td:nth-child(2),
    .items-table td:nth-child(3) {
      text-align: right;
    }
    .totals {
      margin: 20px 0;
      padding: 20px 0;
      border-top: 2px solid #e5e7eb;
      border-bottom: 2px solid #e5e7eb;
    }
    .total-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 12px;
      font-size: 14px;
    }
    .total-row.subtotal {
      color: #6b7280;
    }
    .total-row.tax,
    .total-row.shipping {
      color: #6b7280;
    }
    .total-row.grand-total {
      font-size: 18px;
      font-weight: 600;
      color: #1f2937;
    }
    .invoice-button-container {
      text-align: center;
      margin: 30px 0;
    }
    .invoice-button {
      display: inline-block;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 14px 40px;
      border-radius: 6px;
      text-decoration: none;
      font-weight: 600;
      font-size: 15px;
      border: none;
      cursor: pointer;
      transition: opacity 0.2s;
    }
    .invoice-button:hover {
      opacity: 0.9;
    }
    .shipping-address {
      background: #f3f4f6;
      padding: 16px;
      border-radius: 6px;
      font-size: 14px;
      line-height: 1.8;
    }
    .shipping-address strong {
      display: block;
      margin-bottom: 8px;
    }
    .footer {
      background: #f9fafb;
      padding: 20px;
      text-align: center;
      font-size: 12px;
      color: #6b7280;
      border-top: 1px solid #e5e7eb;
    }
    .divider {
      height: 1px;
      background: #e5e7eb;
      margin: 20px 0;
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Header -->
    <div class="header">
      <h1>Order Confirmed</h1>
      <p>Thank you for your purchase!</p>
    </div>

    <!-- Content -->
    <div class="content">
      <!-- Greeting -->
      <div class="section">
        <p>Hi ${customerName},</p>
        <p>Your order has been confirmed and will be processed shortly. Below are your order details.</p>
      </div>

      <!-- Order Details -->
      <div class="section">
        <div class="section-title">Order Information</div>
        <div class="order-details">
          <div class="order-details-row">
            <span class="order-details-label">Order Number:</span>
            <span class="order-details-value">#${orderNumber}</span>
          </div>
          <div class="order-details-row">
            <span class="order-details-label">Order Date:</span>
            <span class="order-details-value">${formattedDate}</span>
          </div>
        </div>
      </div>

      <!-- Items -->
      <div class="section">
        <div class="section-title">Order Items</div>
        <table class="items-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Qty</th>
              <th>Price</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHTML}
          </tbody>
        </table>
      </div>

      <!-- Totals -->
      <div class="totals">
        <div class="total-row subtotal">
          <span>Subtotal:</span>
          <span>₹${subtotal.toFixed(2)}</span>
        </div>
        <div class="total-row tax">
          <span>Tax:</span>
          <span>₹${taxAmount.toFixed(2)}</span>
        </div>
        <div class="total-row shipping">
          <span>Shipping:</span>
          <span>₹${shippingCharge.toFixed(2)}</span>
        </div>
        <div class="divider"></div>
        <div class="total-row grand-total">
          <span>Total:</span>
          <span>₹${totalAmount.toFixed(2)}</span>
        </div>
      </div>

      <!-- Invoice Download Button -->
      <div class="invoice-button-container">
        <a href="${invoiceDownloadLink}" class="invoice-button">
          ⬇ Download Invoice
        </a>
      </div>

      <!-- Shipping Address -->
      <div class="section">
        <div class="section-title">Shipping Address</div>
        <div class="shipping-address">
          <strong>${shippingAddress.name}</strong>
          ${shippingAddress.address}<br>
          ${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.postalCode}<br>
          ${shippingAddress.country}
        </div>
      </div>

      <!-- Support Message -->
      <div class="section">
        <p style="font-size: 14px; color: #6b7280; margin: 20px 0 0 0;">
          If you have any questions about your order, please don't hesitate to reach out to our support team.
        </p>
      </div>
    </div>

    <!-- Footer -->
    <div class="footer">
      <p style="margin: 0;">Lagorithreads - Premium Clothing</p>
      <p style="margin: 8px 0 0 0;">© 2024 Lagorithreads. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
  `.trim()
}

/**
 * Generate plain text email for order confirmation (fallback)
 */
export function generateOrderConfirmationEmailText(
  content: OrderConfirmationEmailContent
): string {
  const {
    orderNumber,
    customerName,
    orderDate,
    items,
    subtotal,
    taxAmount,
    shippingCharge,
    totalAmount,
    shippingAddress,
    invoiceDownloadLink,
  } = content

  const formattedDate = new Date(orderDate).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const itemsText = items
    .map((item) => `${item.productName} (Qty: ${item.quantity}) - ₹${item.price.toFixed(2)}`)
    .join('\n')

  return `
ORDER CONFIRMED

Hi ${customerName},

Your order has been confirmed and will be processed shortly. Below are your order details.

ORDER INFORMATION
================
Order Number: #${orderNumber}
Order Date: ${formattedDate}

ORDER ITEMS
===========
${itemsText}

ORDER TOTALS
============
Subtotal: ₹${subtotal.toFixed(2)}
Tax: ₹${taxAmount.toFixed(2)}
Shipping: ₹${shippingCharge.toFixed(2)}
---
TOTAL: ₹${totalAmount.toFixed(2)}

DOWNLOAD INVOICE
================
Click the link below to download your invoice:
${invoiceDownloadLink}

SHIPPING ADDRESS
================
${shippingAddress.name}
${shippingAddress.address}
${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.postalCode}
${shippingAddress.country}

If you have any questions about your order, please contact our support team.

Thank you for your purchase!

Lagorithreads - Premium Clothing
© 2024 Lagorithreads. All rights reserved.
  `.trim()
}

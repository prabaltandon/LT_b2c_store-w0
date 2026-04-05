import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses'

interface SendEmailParams {
  to: string
  subject: string
  htmlBody: string
  textBody: string
  attachments?: Array<{
    filename: string
    content: Buffer
    contentType: string
  }>
}

/**
 * Initialize AWS SES client
 */
function getSESClient() {
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY
  const region = process.env.AWS_REGION || 'us-east-1'

  if (!accessKeyId || !secretAccessKey) {
    throw new Error('AWS credentials not configured. Set AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY.')
  }

  return new SESClient({
    region,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  })
}

/**
 * Send email using AWS SES
 */
export async function sendEmail({ to, subject, htmlBody, textBody, attachments }: SendEmailParams) {
  try {
    const sesClient = getSESClient()
    const fromEmail = process.env.AWS_SES_FROM_EMAIL || 'noreply@lagorithreads.co.in'

    console.log('[v0] Sending email via AWS SES to:', to, attachments ? `with ${attachments.length} attachment(s)` : '')

    // If we have attachments, we need to use raw email format
    if (attachments && attachments.length > 0) {
      const { createMimeMessage } = await import('mimetext')
      
      const msg = createMimeMessage()
      msg.setSender({ name: 'Lagorithreads', addr: fromEmail })
      msg.setRecipient(to)
      msg.setSubject(subject)
      msg.addMessage({
        contentType: 'text/plain',
        data: textBody,
      })
      msg.addMessage({
        contentType: 'text/html',
        data: htmlBody,
      })

      // Add attachments
      for (const attachment of attachments) {
        msg.addAttachment({
          filename: attachment.filename,
          contentType: attachment.contentType,
          data: attachment.content,
        })
      }

      const rawMessage = msg.asString()

      const command = new (await import('@aws-sdk/client-ses')).SendRawEmailCommand({
        RawMessage: {
          Data: rawMessage,
        },
      })

      const response = await sesClient.send(command)
      console.log('[v0] Email with attachment sent successfully. Message ID:', response.MessageId)
      return response.MessageId
    }

    // Standard email without attachments
    const command = new (await import('@aws-sdk/client-ses')).SendEmailCommand({
      Source: fromEmail,
      Destination: {
        ToAddresses: [to],
      },
      Message: {
        Subject: {
          Data: subject,
          Charset: 'UTF-8',
        },
        Body: {
          Html: {
            Data: htmlBody,
            Charset: 'UTF-8',
          },
          Text: {
            Data: textBody,
            Charset: 'UTF-8',
          },
        },
      },
    })

    const response = await sesClient.send(command)
    console.log('[v0] Email sent successfully. Message ID:', response.MessageId)
    return response.MessageId
  } catch (error) {
    console.error('[v0] Failed to send email via AWS SES:', error)
    throw error
  }
}

/**
 * Generate order confirmation email HTML
 */
export function generateOrderConfirmationEmailHTML(orderDetails: {
  orderId: string
  orderNumber: string
  customerName: string
  customerEmail: string
  totalAmount: number
  currency: string
  items: Array<{ name: string; quantity: number; price: number }>
  shippingAddress: {
    name: string
    address: string
    city: string
    state: string
    postalCode: string
    country: string
  }
}) {
  const itemsHTML = orderDetails.items
    .map(
      (item) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #eee;">${item.name}</td>
      <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
      <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">₹${(item.price / 100).toFixed(2)}</td>
      <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">₹${((item.price * item.quantity) / 100).toFixed(2)}</td>
    </tr>
  `
    )
    .join('')

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; color: #333; line-height: 1.6; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #f8f8f8; padding: 20px; text-align: center; border-bottom: 3px solid #000; }
        .header h1 { margin: 0; font-size: 28px; color: #000; }
        .content { padding: 20px 0; }
        .section { margin-bottom: 30px; }
        .section h2 { font-size: 16px; font-weight: bold; margin-bottom: 10px; border-bottom: 2px solid #eee; padding-bottom: 8px; }
        .order-info { background-color: #f8f8f8; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
        .order-info p { margin: 5px 0; }
        table { width: 100%; border-collapse: collapse; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; border-top: 1px solid #eee; }
        .button { display: inline-block; background-color: #000; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 15px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Order Confirmation</h1>
        </div>

        <div class="content">
          <p>Dear ${orderDetails.customerName},</p>
          <p>Thank you for your order! We've received your payment and are preparing your items for shipment.</p>

          <div class="section">
            <h2>Order Details</h2>
            <div class="order-info">
              <p><strong>Order Number:</strong> ${orderDetails.orderNumber}</p>
              <p><strong>Order ID:</strong> ${orderDetails.orderId}</p>
              <p><strong>Order Date:</strong> ${new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
          </div>

          <div class="section">
            <h2>Order Items</h2>
            <table>
              <thead>
                <tr style="background-color: #f8f8f8;">
                  <th style="padding: 12px; text-align: left; border-bottom: 2px solid #ddd;">Product</th>
                  <th style="padding: 12px; text-align: center; border-bottom: 2px solid #ddd;">Qty</th>
                  <th style="padding: 12px; text-align: right; border-bottom: 2px solid #ddd;">Price</th>
                  <th style="padding: 12px; text-align: right; border-bottom: 2px solid #ddd;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHTML}
              </tbody>
            </table>
          </div>

          <div class="section">
            <h2>Shipping Address</h2>
            <div class="order-info">
              <p><strong>${orderDetails.shippingAddress.name}</strong></p>
              <p>${orderDetails.shippingAddress.address}</p>
              <p>${orderDetails.shippingAddress.city}, ${orderDetails.shippingAddress.state} ${orderDetails.shippingAddress.postalCode}</p>
              <p>${orderDetails.shippingAddress.country}</p>
            </div>
          </div>

          <div class="section">
            <h2>Order Total</h2>
            <div class="order-info" style="text-align: right;">
              <p style="font-size: 24px; font-weight: bold; color: #000;">
                ${orderDetails.currency} ${(orderDetails.totalAmount / 100).toFixed(2)}
              </p>
            </div>
          </div>

          <p>You can track your order status anytime by visiting your account at Lagorithreads.</p>

          <center>
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/account/orders" class="button">Track Your Order</a>
          </center>

          <p style="margin-top: 30px;">If you have any questions, please don't hesitate to contact our support team.</p>
          <p>Best regards,<br><strong>Lagorithreads Team</strong></p>
        </div>

        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Lagorithreads. All rights reserved.</p>
          <p>This is an automated message. Please do not reply to this email.</p>
        </div>
      </div>
    </body>
    </html>
  `
}

/**
 * Generate order confirmation email text
 */
export function generateOrderConfirmationEmailText(orderDetails: {
  orderId: string
  orderNumber: string
  customerName: string
  totalAmount: number
  currency: string
  items: Array<{ name: string; quantity: number; price: number }>
}) {
  const itemsText = orderDetails.items
    .map((item) => `${item.name} x${item.quantity} - ₹${(item.price / 100).toFixed(2)}`)
    .join('\n')

  return `
Dear ${orderDetails.customerName},

Thank you for your order! We've received your payment and are preparing your items for shipment.

ORDER DETAILS
Order Number: ${orderDetails.orderNumber}
Order ID: ${orderDetails.orderId}
Order Date: ${new Date().toLocaleDateString('en-IN')}

ORDER ITEMS
${itemsText}

ORDER TOTAL
${orderDetails.currency} ${(orderDetails.totalAmount / 100).toFixed(2)}

You can track your order status anytime by visiting your account at Lagorithreads.

If you have any questions, please don't hesitate to contact our support team.

Best regards,
Lagorithreads Team

---
This is an automated message. Please do not reply to this email.
© ${new Date().getFullYear()} Lagorithreads. All rights reserved.
  `
}

/**
 * Generate invoice email HTML
 */
export function generateInvoiceEmailHTML(invoiceDetails: {
  invoiceNumber: string
  customerName: string
  totalAmount: number
  currency: string
  invoiceDate: string
  dueDate: string
  items: Array<{ name: string; quantity: number; price: number; amount: number }>
  shippingAddress: {
    name: string
    address: string
    city: string
    state: string
    postalCode: string
  }
  taxTotal?: number
  shippingCharge?: number
}) {
  const itemsHTML = invoiceDetails.items
    .map(
      (item) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #eee;">${item.name}</td>
      <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
      <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">₹${(item.price / 100).toFixed(2)}</td>
      <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">₹${(item.amount / 100).toFixed(2)}</td>
    </tr>
  `
    )
    .join('')

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; color: #333; line-height: 1.6; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #f8f8f8; padding: 20px; text-align: center; border-bottom: 3px solid #000; }
        .header h1 { margin: 0; font-size: 28px; color: #000; }
        .content { padding: 20px 0; }
        .section { margin-bottom: 30px; }
        .section h2 { font-size: 16px; font-weight: bold; margin-bottom: 10px; border-bottom: 2px solid #eee; padding-bottom: 8px; }
        .invoice-info { background-color: #f8f8f8; padding: 15px; border-radius: 5px; margin-bottom: 20px; display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .invoice-info p { margin: 5px 0; }
        table { width: 100%; border-collapse: collapse; }
        .summary { background-color: #f8f8f8; padding: 15px; border-radius: 5px; text-align: right; }
        .summary-row { display: flex; justify-content: space-between; margin-bottom: 10px; }
        .summary-total { font-size: 18px; font-weight: bold; border-top: 2px solid #ddd; padding-top: 10px; margin-top: 10px; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; border-top: 1px solid #eee; }
        .button { display: inline-block; background-color: #000; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 15px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Invoice</h1>
        </div>

        <div class="content">
          <p>Dear ${invoiceDetails.customerName},</p>
          <p>Thank you for your business! Here is your invoice for the recent order.</p>

          <div class="section">
            <h2>Invoice Details</h2>
            <div class="invoice-info">
              <div>
                <p><strong>Invoice Number:</strong> ${invoiceDetails.invoiceNumber}</p>
                <p><strong>Invoice Date:</strong> ${new Date(invoiceDetails.invoiceDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
              <div>
                <p><strong>Due Date:</strong> ${new Date(invoiceDetails.dueDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                <p><strong>Status:</strong> <span style="color: green; font-weight: bold;">Paid</span></p>
              </div>
            </div>
          </div>

          <div class="section">
            <h2>Billing Address</h2>
            <p>
              ${invoiceDetails.shippingAddress.name}<br>
              ${invoiceDetails.shippingAddress.address}<br>
              ${invoiceDetails.shippingAddress.city}, ${invoiceDetails.shippingAddress.state} ${invoiceDetails.shippingAddress.postalCode}
            </p>
          </div>

          <div class="section">
            <h2>Invoice Items</h2>
            <table>
              <thead>
                <tr style="background-color: #f8f8f8;">
                  <th style="padding: 12px; text-align: left; border-bottom: 2px solid #ddd;">Product</th>
                  <th style="padding: 12px; text-align: center; border-bottom: 2px solid #ddd;">Quantity</th>
                  <th style="padding: 12px; text-align: right; border-bottom: 2px solid #ddd;">Unit Price</th>
                  <th style="padding: 12px; text-align: right; border-bottom: 2px solid #ddd;">Amount</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHTML}
              </tbody>
            </table>
          </div>

          <div class="section">
            <h2>Invoice Summary</h2>
            <div class="summary">
              ${invoiceDetails.items.reduce((sum, item) => sum + item.amount, 0) > 0 ? `<div class="summary-row"><span>Subtotal:</span><span>₹${(invoiceDetails.items.reduce((sum, item) => sum + item.amount, 0) / 100).toFixed(2)}</span></div>` : ''}
              ${invoiceDetails.taxTotal ? `<div class="summary-row"><span>Tax:</span><span>₹${(invoiceDetails.taxTotal / 100).toFixed(2)}</span></div>` : ''}
              ${invoiceDetails.shippingCharge ? `<div class="summary-row"><span>Shipping:</span><span>₹${(invoiceDetails.shippingCharge / 100).toFixed(2)}</span></div>` : ''}
              <div class="summary-total">
                <div class="summary-row"><span>Total:</span><span>₹${(invoiceDetails.totalAmount / 100).toFixed(2)}</span></div>
              </div>
            </div>
          </div>

          <p style="margin-top: 30px;">Thank you for your business! If you have any questions about this invoice, please contact us at support@lagorithreads.co.in</p>
        </div>

        <div class="footer">
          <p>This is an automated invoice. Please do not reply to this email.</p>
          <p>© ${new Date().getFullYear()} Lagorithreads. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `
}

/**
 * Generate invoice email text
 */
export function generateInvoiceEmailText(invoiceDetails: {
  invoiceNumber: string
  customerName: string
  totalAmount: number
  currency: string
  invoiceDate: string
  dueDate: string
  items: Array<{ name: string; quantity: number; price: number; amount: number }>
  shippingAddress: {
    name: string
    address: string
    city: string
    state: string
    postalCode: string
  }
  taxTotal?: number
  shippingCharge?: number
}) {
  const itemsText = invoiceDetails.items
    .map((item) => `${item.name} x${item.quantity} - ₹${(item.amount / 100).toFixed(2)}`)
    .join('\n')

  const subtotal = invoiceDetails.items.reduce((sum, item) => sum + item.amount, 0)

  return `
INVOICE

Invoice Number: ${invoiceDetails.invoiceNumber}
Invoice Date: ${new Date(invoiceDetails.invoiceDate).toLocaleDateString('en-IN')}
Due Date: ${new Date(invoiceDetails.dueDate).toLocaleDateString('en-IN')}
Status: Paid

BILLING ADDRESS
${invoiceDetails.shippingAddress.name}
${invoiceDetails.shippingAddress.address}
${invoiceDetails.shippingAddress.city}, ${invoiceDetails.shippingAddress.state} ${invoiceDetails.shippingAddress.postalCode}

INVOICE ITEMS
${itemsText}

INVOICE SUMMARY
Subtotal: ₹${(subtotal / 100).toFixed(2)}
${invoiceDetails.taxTotal ? `Tax: ₹${(invoiceDetails.taxTotal / 100).toFixed(2)}` : ''}
${invoiceDetails.shippingCharge ? `Shipping: ₹${(invoiceDetails.shippingCharge / 100).toFixed(2)}` : ''}
Total: ₹${(invoiceDetails.totalAmount / 100).toFixed(2)}

Thank you for your business!
If you have any questions, please contact us at support@lagorithreads.co.in

---
This is an automated invoice. Please do not reply to this email.
© ${new Date().getFullYear()} Lagorithreads. All rights reserved.
  `
}

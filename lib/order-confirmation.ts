import { cms } from '@/lib/cms'
import type { CMSOrder } from '@/lib/cms/types'
import {
  createOrGetZohoCustomer,
  createZohoInvoice,
  generateZohoInvoiceShareLink,
} from '@/lib/zoho-service'
import {
  generateOrderConfirmationEmailHTML,
  generateOrderConfirmationEmailText,
} from '@/lib/email-templates'
import { sendEmailViaSES } from '@/lib/ses-service'

interface ConfirmOrderPaymentDetails {
  paymentId?: string
  orderId?: string
  transactionId?: string
  paidAt?: string
  verifiedAt?: string
}

/**
 * Idempotently confirms a paid order, creates a Zoho invoice, and emails the customer.
 */
export async function confirmOrderPayment(
  order: CMSOrder,
  paymentDetails: ConfirmOrderPaymentDetails
): Promise<void> {
  if (order.status === 'payment_confirmed') {
    return
  }

  await cms.orders.updateStatus(order._id, 'payment_confirmed')

  await cms.orders.updatePaymentInfo(order._id, {
    status: 'success',
    paymentId: paymentDetails.paymentId,
    orderId: paymentDetails.orderId,
    transactionId: paymentDetails.transactionId,
    paidAt: paymentDetails.paidAt || new Date().toISOString(),
    verifiedAt: paymentDetails.verifiedAt || new Date().toISOString(),
  })

  const shippingAddressLine =
    order.shippingAddress?.address || order.shippingAddress?.addressLine1 || ''
  const shippingPostalCode =
    order.shippingAddress?.postalCode || order.shippingAddress?.pincode || ''
  const customerName = order.customerName || order.shippingAddress?.fullName || 'Customer'
  const customerEmail = order.customerEmail
  const customerPhone = order.phone || order.shippingAddress?.phone || ''

  let invoiceShareLink = ''

  if (customerEmail) {
    try {
      const zohoCustomer = await createOrGetZohoCustomer({
        customer_name: customerName,
        email: customerEmail,
        phone: customerPhone,
        billing_address: {
          address: shippingAddressLine,
          city: order.shippingAddress?.city || '',
          state: order.shippingAddress?.state || '',
          zip: shippingPostalCode,
          country: order.shippingAddress?.country || 'India',
        },
      })

      const lineItems = (order.items || []).map((item) => ({
        item_name: item.productName || 'Product',
        quantity: item.quantity || 1,
        unit_price: (item.price || 0) / 100,
        description: item.productSku || undefined,
      }))

      const invoice = await createZohoInvoice({
        customer_id: zohoCustomer.customer_id,
        customer_name: customerName,
        customer_email: customerEmail,
        line_items: lineItems,
        reference_number: order.orderNumber,
        notes: `Order placed via Lagorithreads\nOrder ID: ${order.orderNumber}\nPayment Method: Cashfree`,
        tax_total: order.taxAmount ? order.taxAmount / 100 : undefined,
        shipping_charge: order.shippingCharge ? order.shippingCharge / 100 : undefined,
        total: (order.totalAmount || 0) / 100,
        date: new Date().toISOString().split('T')[0],
        due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      })

      invoiceShareLink = await generateZohoInvoiceShareLink(invoice.invoice_id)

      await cms.orders.updateInvoiceDetails(order._id, {
        zohoInvoiceId: invoice.invoice_id,
        zohoInvoiceNumber: invoice.invoice_number,
        zohoInvoiceUrl: invoice.invoice_url,
        invoiceShareLink,
      })
    } catch (zohoError) {
      console.error('[OrderConfirmation] Failed to create Zoho invoice:', zohoError)
    }

    try {
      const taxAmountRupees = (order.taxAmount || 0) / 100
      const shippingRupees = (order.shippingCharge || 0) / 100
      const totalRupees = (order.totalAmount || 0) / 100
      const subtotalRupees = Math.max(0, totalRupees - taxAmountRupees - shippingRupees)

      const emailContent = {
        orderNumber: order.orderNumber,
        customerName,
        orderDate: order.createdAt || new Date().toISOString(),
        items: (order.items || []).map((item) => ({
          productName: item.productName || 'Product',
          quantity: item.quantity || 1,
          price: (item.price || 0) / 100,
        })),
        subtotal: subtotalRupees,
        taxAmount: taxAmountRupees,
        shippingCharge: shippingRupees,
        totalAmount: totalRupees,
        shippingAddress: {
          name: customerName,
          address: shippingAddressLine,
          city: order.shippingAddress?.city || '',
          state: order.shippingAddress?.state || '',
          postalCode: shippingPostalCode,
          country: order.shippingAddress?.country || 'India',
        },
        invoiceDownloadLink: invoiceShareLink || '#',
      }

      const htmlBody = generateOrderConfirmationEmailHTML(emailContent)
      const textBody = generateOrderConfirmationEmailText(emailContent)

      await sendEmailViaSES({
        to: customerEmail,
        subject: `Order Confirmation - ${order.orderNumber}`,
        htmlBody,
        textBody,
      })
    } catch (emailError) {
      console.error('[OrderConfirmation] Error sending confirmation email:', emailError)
    }
  }
}

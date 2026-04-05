import axios, { AxiosInstance } from 'axios'

interface ZohoCustomer {
  customer_name: string
  email: string
  phone: string
  billing_address: {
    address: string
    city: string
    state: string
    zip: string
    country: string
  }
}

interface ZohoLineItem {
  item_name: string
  quantity: number
  unit_price: number
  tax_id?: string
  description?: string
}

interface ZohoInvoiceData {
  customer_id?: string
  customer_name: string
  customer_email: string
  line_items: ZohoLineItem[]
  reference_number: string
  notes?: string
  tax_total?: number
  shipping_charge?: number
  total?: number
  due_date?: string
  date?: string
}

/**
 * Initialize Zoho Books API client
 */
function getZohoClient(): AxiosInstance {
  const refreshToken = process.env.ZOHO_REFRESH_TOKEN
  const clientId = process.env.ZOHO_CLIENT_ID
  const clientSecret = process.env.ZOHO_CLIENT_SECRET
  const organizationId = process.env.ZOHO_ORGANIZATION_ID

  if (!refreshToken || !clientId || !clientSecret || !organizationId) {
    throw new Error(
      'Zoho credentials not configured. Set ZOHO_REFRESH_TOKEN, ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET, and ZOHO_ORGANIZATION_ID.'
    )
  }

  const baseURL = 'https://www.zohoapis.com/books/v3'

  return axios.create({
    baseURL,
    headers: {
      'Authorization': `Bearer ${refreshToken}`,
      'X-com-zoho-books-organizationid': organizationId,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  })
}

/**
 * Create or get customer in Zoho Books
 */
export async function createOrGetZohoCustomer(
  customer: ZohoCustomer
): Promise<{ customer_id: string; customer_name: string }> {
  try {
    console.log('[v0] Creating/Getting Zoho customer:', customer.customer_name)

    const client = getZohoClient()
    const organizationId = process.env.ZOHO_ORGANIZATION_ID

    // Search for existing customer by email
    const searchResponse = await client.get('/contacts', {
      params: {
        organization_id: organizationId,
        email: customer.email,
      },
    })

    if (searchResponse.data.contacts && searchResponse.data.contacts.length > 0) {
      const existingCustomer = searchResponse.data.contacts[0]
      console.log('[v0] Customer already exists in Zoho:', existingCustomer.contact_id)
      return {
        customer_id: existingCustomer.contact_id,
        customer_name: existingCustomer.contact_name,
      }
    }

    // Create new customer
    console.log('[v0] Creating new customer in Zoho:', customer.customer_name)

    const createResponse = await client.post('/contacts', new URLSearchParams({
      organization_id: organizationId,
      contact_name: customer.customer_name,
      email: customer.email,
      phone: customer.phone,
      billing_address_street: customer.billing_address.address,
      billing_address_city: customer.billing_address.city,
      billing_address_state: customer.billing_address.state,
      billing_address_zip: customer.billing_address.zip,
      billing_address_country: customer.billing_address.country,
      is_portal_enabled: false,
    }).toString())

    const newCustomer = createResponse.data.contact
    console.log('[v0] New Zoho customer created:', newCustomer.contact_id)

    return {
      customer_id: newCustomer.contact_id,
      customer_name: newCustomer.contact_name,
    }
  } catch (error) {
    console.error('[v0] Error creating/getting Zoho customer:', error)
    throw error
  }
}

/**
 * Create invoice in Zoho Books
 */
export async function createZohoInvoice(invoiceData: ZohoInvoiceData): Promise<{
  invoice_id: string
  invoice_number: string
  invoice_url: string
}> {
  try {
    console.log('[v0] Creating Zoho invoice for customer:', invoiceData.customer_name)

    const client = getZohoClient()
    const organizationId = process.env.ZOHO_ORGANIZATION_ID

    // Prepare line items for Zoho format
    const lineItemsStr = invoiceData.line_items
      .map(
        (item, index) =>
          `line_items[${index}][item_name]=${encodeURIComponent(item.item_name)}&` +
          `line_items[${index}][quantity]=${item.quantity}&` +
          `line_items[${index}][unit_price]=${item.unit_price}` +
          (item.description ? `&line_items[${index}][description]=${encodeURIComponent(item.description)}` : '')
      )
      .join('&')

    const params = new URLSearchParams({
      organization_id: organizationId,
      customer_id: invoiceData.customer_id || '',
      customer_name: invoiceData.customer_name,
      customer_email: invoiceData.customer_email,
      reference_number: invoiceData.reference_number,
      notes: invoiceData.notes || '',
      date: invoiceData.date || new Date().toISOString().split('T')[0],
      due_date: invoiceData.due_date || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    })

    if (invoiceData.tax_total) {
      params.append('tax_total', invoiceData.tax_total.toString())
    }

    if (invoiceData.shipping_charge) {
      params.append('shipping_charge', invoiceData.shipping_charge.toString())
    }

    const formData = `${params.toString()}&${lineItemsStr}`

    const createResponse = await client.post('/invoices', formData)

    const invoice = createResponse.data.invoice
    console.log('[v0] Zoho invoice created successfully:', invoice.invoice_id)

    return {
      invoice_id: invoice.invoice_id,
      invoice_number: invoice.invoice_number,
      invoice_url: invoice.invoice_url || `https://books.zoho.com/portal/lagorithreads/invoices/${invoice.invoice_id}`,
    }
  } catch (error) {
    console.error('[v0] Error creating Zoho invoice:', error)
    throw error
  }
}

/**
 * Send invoice via Zoho
 */
export async function sendZohoInvoice(invoiceId: string, recipientEmail: string): Promise<boolean> {
  try {
    console.log('[v0] Sending Zoho invoice to:', recipientEmail)

    const client = getZohoClient()
    const organizationId = process.env.ZOHO_ORGANIZATION_ID

    const params = new URLSearchParams({
      organization_id: organizationId,
      to_mail: recipientEmail,
    })

    await client.post(`/invoices/${invoiceId}/send`, params.toString())

    console.log('[v0] Zoho invoice sent successfully to:', recipientEmail)
    return true
  } catch (error) {
    console.error('[v0] Error sending Zoho invoice:', error)
    throw error
  }
}

/**
 * Get invoice PDF from Zoho
 */
export async function getZohoInvoicePDF(invoiceId: string): Promise<Buffer> {
  try {
    console.log('[v0] Fetching Zoho invoice PDF:', invoiceId)

    const client = getZohoClient()
    const organizationId = process.env.ZOHO_ORGANIZATION_ID

    const response = await client.get(`/invoices/${invoiceId}/pdf`, {
      params: {
        organization_id: organizationId,
      },
      responseType: 'arraybuffer',
    })

    console.log('[v0] Zoho invoice PDF fetched successfully')
    return Buffer.from(response.data)
  } catch (error) {
    console.error('[v0] Error fetching Zoho invoice PDF:', error)
    throw error
  }
}

/**
 * Generate invoice share link from Zoho
 */
export async function generateZohoInvoiceShareLink(invoiceId: string): Promise<string> {
  try {
    console.log('[v0] Generating Zoho invoice share link for:', invoiceId)

    const client = getZohoClient()
    const organizationId = process.env.ZOHO_ORGANIZATION_ID

    const params = new URLSearchParams({
      organization_id: organizationId,
    })

    const response = await client.post(`/invoices/${invoiceId}/pdf/generate`, params.toString())

    // Extract the share link from response
    // Zoho returns the invoice with a share_url or we construct one
    const invoice = response.data.invoice || response.data
    const shareLink = invoice.invoice_url || invoice.share_url || `https://books.zoho.com/portal/lagorithreads/invoices/${invoiceId}`

    console.log('[v0] Zoho invoice share link generated successfully')
    return shareLink
  } catch (error) {
    console.error('[v0] Error generating Zoho invoice share link:', error)
    // Fallback to direct URL if generation fails
    const invoiceId_str = invoiceId
    return `https://books.zoho.com/portal/lagorithreads/invoices/${invoiceId_str}`
  }
}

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

let cachedZohoAccessToken: string | null = null
let cachedZohoTokenExpiry = 0

/**
 * Exchange Zoho refresh token for a short-lived OAuth access token.
 */
async function getZohoAccessToken(): Promise<string> {
  if (cachedZohoAccessToken && Date.now() < cachedZohoTokenExpiry) {
    return cachedZohoAccessToken
  }

  const refreshToken = process.env.ZOHO_REFRESH_TOKEN
  const clientId = process.env.ZOHO_CLIENT_ID
  const clientSecret = process.env.ZOHO_CLIENT_SECRET

  if (!refreshToken || !clientId || !clientSecret) {
    throw new Error(
      'Zoho credentials not configured. Set ZOHO_REFRESH_TOKEN, ZOHO_CLIENT_ID, and ZOHO_CLIENT_SECRET.'
    )
  }

  const tokenParams = new URLSearchParams({
    refresh_token: refreshToken,
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: 'refresh_token',
  })

  const accountsDomain = process.env.ZOHO_ACCOUNTS_URL || 'https://accounts.zoho.com'
  const tokenResponse = await axios.post(`${accountsDomain}/oauth/v2/token`, tokenParams.toString(), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  })

  const { access_token, expires_in } = tokenResponse.data
  if (!access_token) {
    throw new Error('Failed to obtain Zoho OAuth access token')
  }

  cachedZohoAccessToken = access_token
  const ttlSeconds = typeof expires_in === 'number' ? expires_in : 3600
  cachedZohoTokenExpiry = Date.now() + Math.max(ttlSeconds - 60, 60) * 1000
  return access_token
}

function getZohoOrgId(): string {
  const organizationId = process.env.ZOHO_ORGANIZATION_ID
  if (!organizationId) {
    throw new Error('ZOHO_ORGANIZATION_ID is not configured.')
  }
  return organizationId
}

/**
 * Initialize Zoho Books API client
 */
async function getZohoClient(): Promise<AxiosInstance> {
  const organizationId = getZohoOrgId()
  const accessToken = await getZohoAccessToken()
  const baseURL = process.env.ZOHO_API_BASE_URL || 'https://www.zohoapis.com/books/v3'

  return axios.create({
    baseURL,
    headers: {
      Authorization: `Zoho-oauthtoken ${accessToken}`,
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
    const client = await getZohoClient()
    const organizationId = getZohoOrgId()

    // Search for existing customer by email
    const searchResponse = await client.get('/contacts', {
      params: {
        organization_id: organizationId,
        email: customer.email,
      },
    })

    if (searchResponse.data.contacts && searchResponse.data.contacts.length > 0) {
      const existingCustomer = searchResponse.data.contacts[0]
      return {
        customer_id: existingCustomer.contact_id,
        customer_name: existingCustomer.contact_name,
      }
    }

    // Create new customer
    const createResponse = await client.post(
      '/contacts',
      new URLSearchParams({
        organization_id: organizationId,
        contact_name: customer.customer_name,
        email: customer.email,
        phone: customer.phone,
        billing_address_street: customer.billing_address.address,
        billing_address_city: customer.billing_address.city,
        billing_address_state: customer.billing_address.state,
        billing_address_zip: customer.billing_address.zip,
        billing_address_country: customer.billing_address.country,
        is_portal_enabled: 'false',
      }).toString()
    )

    const newCustomer = createResponse.data.contact

    return {
      customer_id: newCustomer.contact_id,
      customer_name: newCustomer.contact_name,
    }
  } catch (error) {
    console.error('[Zoho] Error creating/getting Zoho customer:', error)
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
    const client = await getZohoClient()
    const organizationId = getZohoOrgId()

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

    const formData = lineItemsStr ? `${params.toString()}&${lineItemsStr}` : params.toString()

    const createResponse = await client.post('/invoices', formData)

    const invoice = createResponse.data.invoice

    return {
      invoice_id: invoice.invoice_id,
      invoice_number: invoice.invoice_number,
      invoice_url: invoice.invoice_url || `https://books.zoho.com/portal/lagorithreads/invoices/${invoice.invoice_id}`,
    }
  } catch (error) {
    console.error('[Zoho] Error creating Zoho invoice:', error)
    throw error
  }
}

/**
 * Send invoice via Zoho
 */
export async function sendZohoInvoice(invoiceId: string, recipientEmail: string): Promise<boolean> {
  try {
    const client = await getZohoClient()
    const organizationId = getZohoOrgId()

    const params = new URLSearchParams({
      organization_id: organizationId,
      to_mail: recipientEmail,
    })

    await client.post(`/invoices/${invoiceId}/send`, params.toString())
    return true
  } catch (error) {
    console.error('[Zoho] Error sending Zoho invoice:', error)
    throw error
  }
}

/**
 * Get invoice PDF from Zoho
 */
export async function getZohoInvoicePDF(invoiceId: string): Promise<Buffer> {
  try {
    const client = await getZohoClient()
    const organizationId = getZohoOrgId()

    const response = await client.get(`/invoices/${invoiceId}/pdf`, {
      params: {
        organization_id: organizationId,
      },
      responseType: 'arraybuffer',
    })

    return Buffer.from(response.data)
  } catch (error) {
    console.error('[Zoho] Error fetching Zoho invoice PDF:', error)
    throw error
  }
}

/**
 * Generate invoice share link from Zoho
 */
export async function generateZohoInvoiceShareLink(invoiceId: string): Promise<string> {
  try {
    const client = await getZohoClient()
    const organizationId = getZohoOrgId()

    const params = new URLSearchParams({
      organization_id: organizationId,
    })

    const response = await client.post(`/invoices/${invoiceId}/pdf/generate`, params.toString())

    const invoice = response.data.invoice || response.data
    return invoice.invoice_url || invoice.share_url || `https://books.zoho.com/portal/lagorithreads/invoices/${invoiceId}`
  } catch (error) {
    console.error('[Zoho] Error generating Zoho invoice share link:', error)
    return `https://books.zoho.com/portal/lagorithreads/invoices/${invoiceId}`
  }
}

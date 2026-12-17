/**
 * Order Service (Supabase)
 * Handles all order-related database operations in Supabase PostgreSQL.
 */

import crypto from 'crypto'
import { getSupabaseAdmin } from '@/lib/supabase/client'
import { mapOrderRow } from '@/lib/supabase/mappers'
import { SettingsService } from './settings.service'
import type {
  CMSOrder,
  CMSPaymentInfo,
  CMSPolicy,
} from '../types'

function sanitizeOrderLookup(value: string): string {
  return value.replace(/[(),.%*\\]/g, '').trim()
}

function formatSupabaseError(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }
  if (error && typeof error === 'object') {
    const err = error as { code?: string; message?: string; details?: string; hint?: string }
    const parts = [err.code, err.message, err.details, err.hint].filter(Boolean)
    if (parts.length > 0) return parts.join(' - ')
    try {
      return JSON.stringify(error)
    } catch {
      return String(error)
    }
  }
  return String(error)
}

function extractMissingColumn(err: any): string | null {
  if (!err || (err.code !== '42703' && err.code !== 'PGRST204')) return null
  const msg = String(err.message || '')
  const pgrstMatch = msg.match(/Could not find the '([^']+)' column/i)
  if (pgrstMatch?.[1]) return pgrstMatch[1]
  const pgMatch = msg.match(/column (?:\w+\.)?"?([a-zA-Z0-9_]+)"?(?: of relation "[^"]+")? does not exist/i)
  return pgMatch?.[1] || null
}

function isInvalidSyntaxError(err: any): boolean {
  return err?.code === '22P02'
}

const OPTIONAL_ORDER_COLUMNS = new Set([
  'billing_address',
  'tax_amount',
  'shipping_charge',
  'subtotal',
  'payment',
  'shipping',
  'notes',
  'zoho_invoice_id',
  'zoho_invoice_number',
  'zoho_invoice_url',
  'invoice_share_link',
  'customer_name',
  'customer_email',
  'phone',
  'created_at',
  'updated_at',
])

const OPTIONAL_ORDER_ITEM_COLUMNS = new Set([
  'product_sku',
  'color',
  'product_name',
])

let cachedOrdersOwnerCol: 'clerk_id' | 'user_id' | null = null

async function resolveUserIdFromClerkId(clerkId: string): Promise<string | null> {
  const supabase = getSupabaseAdmin()
  const { data } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_id', clerkId)
    .maybeSingle()
  return data?.id || null
}

async function resolveClerkIdFromUserId(userId: string): Promise<string | null> {
  const supabase = getSupabaseAdmin()
  const { data } = await supabase
    .from('users')
    .select('clerk_id')
    .eq('id', userId)
    .maybeSingle()
  return data?.clerk_id || null
}

async function mapOrderRowWithClerkId(row: any): Promise<CMSOrder> {
  const mapped = mapOrderRow(row, row.order_items || [])
  if (!row.clerk_id && row.user_id) {
    const clerkId = await resolveClerkIdFromUserId(row.user_id)
    if (clerkId) mapped.clerkId = clerkId
  }
  return mapped
}

function isMissingOrderColumnError(err: any, col: string): boolean {
  return Boolean(
    err &&
      (err.code === '42703' || err.code === 'PGRST204') &&
      String(err.message || '').includes(col)
  )
}

async function updateOrderWithFallback(
  orderId: string,
  initialPayload: Record<string, any>
): Promise<CMSOrder> {
  const supabase = getSupabaseAdmin()
  const payload = { ...initialPayload }

  for (let attempt = 0; attempt < 8; attempt++) {
    if (Object.keys(payload).length === 0) {
      const existing = await OrderService.getById(orderId)
      if (existing) return existing
      throw new Error('Order not found')
    }

    const { data, error } = await supabase
      .from('orders')
      .update(payload)
      .eq('id', orderId)
      .select('*, order_items(*)')
      .single()

    if (!error) {
      return mapOrderRow(data, data.order_items || [])
    }

    const missingCol = extractMissingColumn(error)
    if (missingCol && missingCol in payload && OPTIONAL_ORDER_COLUMNS.has(missingCol)) {
      delete payload[missingCol]
      continue
    }

    throw new Error(formatSupabaseError(error))
  }

  throw new Error('Failed to update order after schema compatibility retries')
}

export class OrderService {
  /**
   * Get order by ID or orderNumber
   */
  static async getById(orderId: string): Promise<CMSOrder | null> {
    try {
      const cleaned = sanitizeOrderLookup(orderId)
      if (!cleaned) return null

      const supabase = getSupabaseAdmin()
      let data: any = null

      const byId = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('id', cleaned)
        .maybeSingle()

      if (byId.error) {
        if (!isInvalidSyntaxError(byId.error)) {
          throw new Error(formatSupabaseError(byId.error))
        }
      } else {
        data = byId.data
      }

      if (!data) {
        const byOrderNumber = await supabase
          .from('orders')
          .select('*, order_items(*)')
          .eq('order_number', cleaned)
          .maybeSingle()

        if (byOrderNumber.error) {
          throw new Error(formatSupabaseError(byOrderNumber.error))
        }
        data = byOrderNumber.data
      }

      return data ? await mapOrderRowWithClerkId(data) : null
    } catch (error) {
      const message = formatSupabaseError(error)
      console.error('[Supabase] Error fetching order by ID:', message)
      throw error instanceof Error ? error : new Error(message)
    }
  }

  /**
   * Get all orders by user (Clerk ID)
   */
  static async getByClerkId(clerkId: string): Promise<CMSOrder[]> {
    try {
      const supabase = getSupabaseAdmin()
      const ownerCol = cachedOrdersOwnerCol || 'clerk_id'
      let ownerVal: string | null = clerkId

      if (ownerCol === 'user_id') {
        ownerVal = await resolveUserIdFromClerkId(clerkId)
        if (!ownerVal) return []
      }

      let { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq(ownerCol, ownerVal)
        .order('created_at', { ascending: false })

      if (error && isMissingOrderColumnError(error, ownerCol)) {
        const fallbackCol = ownerCol === 'clerk_id' ? 'user_id' : 'clerk_id'
        cachedOrdersOwnerCol = fallbackCol
        const fallbackVal =
          fallbackCol === 'user_id' ? await resolveUserIdFromClerkId(clerkId) : clerkId
        if (!fallbackVal) return []

        const retry = await supabase
          .from('orders')
          .select('*, order_items(*)')
          .eq(fallbackCol, fallbackVal)
          .order('created_at', { ascending: false })
        data = retry.data
        error = retry.error
      }

      if (error) throw error
      return (data || []).map((row) => mapOrderRow(row, row.order_items || []))
    } catch (error) {
      console.error('[Supabase] Error fetching orders by clerk ID:', error)
      throw error
    }
  }

  /**
   * Get order by order number
   */
  static async getByOrderNumber(orderNumber: string): Promise<CMSOrder | null> {
    try {
      const supabase = getSupabaseAdmin()
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('order_number', orderNumber)
        .maybeSingle()

      if (error) throw error
      return data ? await mapOrderRowWithClerkId(data) : null
    } catch (error) {
      console.error('[Supabase] Error fetching order by number:', error)
      throw error
    }
  }

  /**
   * Get recent orders
   */
  static async getRecent(): Promise<CMSOrder[]> {
    try {
      const supabase = getSupabaseAdmin()
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .order('created_at', { ascending: false })
        .limit(10)

      if (error) throw error
      return (data || []).map((row) => mapOrderRow(row, row.order_items || []))
    } catch (error) {
      console.error('[Supabase] Error fetching recent orders:', error)
      throw error
    }
  }

  /**
   * Create a new order and its line items in Supabase
   */
  static async create(
    orderData: Omit<CMSOrder, '_id' | '_type' | 'createdAt' | 'updatedAt'>
  ): Promise<CMSOrder> {
    try {
      const supabase = getSupabaseAdmin()
      const orderId = crypto.randomUUID()
      const now = new Date().toISOString()

      let ownerCol: 'clerk_id' | 'user_id' = cachedOrdersOwnerCol || 'clerk_id'
      const resolvedUserId = await resolveUserIdFromClerkId(orderData.clerkId)

      const payload: Record<string, any> = {
        id: orderId,
        order_number: orderData.orderNumber,
        status: orderData.status || 'pending',
        customer_name: orderData.customerName || '',
        customer_email: orderData.customerEmail || '',
        phone: orderData.phone || '',
        shipping_address: orderData.shippingAddress,
        billing_address: orderData.billingAddress || null,
        total_amount: orderData.totalAmount,
        tax_amount: orderData.taxAmount ?? null,
        shipping_charge: orderData.shippingCharge ?? null,
        subtotal: orderData.subtotal ?? null,
        payment: orderData.payment || { status: 'pending' },
        shipping: orderData.shipping || null,
        notes: orderData.notes || null,
        zoho_invoice_id: orderData.zohoInvoiceId || null,
        zoho_invoice_number: orderData.zohoInvoiceNumber || null,
        zoho_invoice_url: orderData.zohoInvoiceUrl || null,
        invoice_share_link: orderData.invoiceShareLink || null,
        created_at: now,
        updated_at: now,
        [ownerCol]: ownerCol === 'user_id' ? resolvedUserId || orderData.clerkId : orderData.clerkId,
      }

      let createdOrder: any = null
      let triedOwnerFallback = false
      let triedOmitId = false

      for (let attempt = 0; attempt < 25; attempt++) {
        const { data, error } = await supabase
          .from('orders')
          .insert(payload)
          .select('*')
          .single()

        if (!error) {
          createdOrder = data
          break
        }

        if (isMissingOrderColumnError(error, ownerCol) && !triedOwnerFallback) {
          triedOwnerFallback = true
          delete payload[ownerCol]
          const fallbackCol = ownerCol === 'clerk_id' ? 'user_id' : 'clerk_id'
          ownerCol = fallbackCol
          cachedOrdersOwnerCol = fallbackCol
          payload[fallbackCol] =
            fallbackCol === 'user_id' ? resolvedUserId || orderData.clerkId : orderData.clerkId
          continue
        }

        if (isMissingOrderColumnError(error, ownerCol)) {
          delete payload[ownerCol]
          continue
        }

        const missingCol = extractMissingColumn(error)
        if (missingCol && missingCol in payload && OPTIONAL_ORDER_COLUMNS.has(missingCol)) {
          delete payload[missingCol]
          continue
        }

        if (!triedOmitId && 'id' in payload && isInvalidSyntaxError(error)) {
          const msg = String(error.message || '').toLowerCase()
          if (msg.includes('bigint') || msg.includes('integer') || msg.includes('int4') || msg.includes('int8')) {
            triedOmitId = true
            delete payload.id
            continue
          }
        }

        throw new Error(`Supabase orders insert failed: ${formatSupabaseError(error)}`)
      }

      if (!createdOrder) {
        throw new Error('Supabase orders insert failed after schema compatibility retries')
      }

      const persistedOrderId = createdOrder.id || orderId
      let insertedItems: any[] = []
      if (Array.isArray(orderData.items) && orderData.items.length > 0) {
        let itemRows: Array<Record<string, any>> = orderData.items.map((item) => ({
          order_id: persistedOrderId,
          product_id: item.productId,
          product_name: item.productName,
          product_sku: item.productSku || null,
          quantity: item.quantity,
          size: item.size,
          color: item.color || '',
          price: item.price,
        }))

        let itemsSaved = false
        for (let attempt = 0; attempt < 6; attempt++) {
          const { data: itemsData, error: itemsError } = await supabase
            .from('order_items')
            .insert(itemRows)
            .select('*')

          if (!itemsError) {
            insertedItems = itemsData || []
            itemsSaved = true
            break
          }

          const missingItemCol = extractMissingColumn(itemsError)
          if (missingItemCol && OPTIONAL_ORDER_ITEM_COLUMNS.has(missingItemCol)) {
            itemRows = itemRows.map((row) => {
              const next = { ...row }
              delete next[missingItemCol]
              return next
            })
            continue
          }

          await supabase.from('orders').delete().eq('id', persistedOrderId)
          throw new Error(`Supabase order_items insert failed: ${formatSupabaseError(itemsError)}`)
        }

        if (!itemsSaved) {
          await supabase.from('orders').delete().eq('id', persistedOrderId)
          throw new Error('Supabase order_items insert failed after schema compatibility retries')
        }
      }

      return mapOrderRow(createdOrder, insertedItems)
    } catch (error) {
      const message = formatSupabaseError(error)
      console.error('[Supabase] Error creating order:', message, error)
      throw error instanceof Error ? error : new Error(message)
    }
  }

  /**
   * Update order status
   */
  static async updateStatus(orderId: string, status: CMSOrder['status']): Promise<CMSOrder> {
    try {
      return await updateOrderWithFallback(orderId, {
        status,
        updated_at: new Date().toISOString(),
      })
    } catch (error) {
      const message = formatSupabaseError(error)
      console.error('[Supabase] Error updating order status:', message)
      throw error instanceof Error ? error : new Error(message)
    }
  }

  /**
   * Merge and update payment info without clobbering existing fields
   */
  static async updatePaymentInfo(
    orderId: string,
    paymentInfo: Partial<CMSPaymentInfo>
  ): Promise<CMSOrder> {
    try {
      const supabase = getSupabaseAdmin()
      const { data: existing, error: fetchError } = await supabase
        .from('orders')
        .select('payment')
        .eq('id', orderId)
        .single()

      if (fetchError) {
        if (isMissingOrderColumnError(fetchError, 'payment')) {
          const fallbackOrder = await this.getById(orderId)
          if (fallbackOrder) return fallbackOrder
        }
        throw new Error(formatSupabaseError(fetchError))
      }

      const mergedPayment: Record<string, unknown> = {
        ...(existing?.payment || {}),
      }
      for (const [key, value] of Object.entries(paymentInfo)) {
        if (value !== undefined) {
          mergedPayment[key] = value
        }
      }

      return await updateOrderWithFallback(orderId, {
        payment: mergedPayment,
        updated_at: new Date().toISOString(),
      })
    } catch (error) {
      const message = formatSupabaseError(error)
      console.error('[Supabase] Error updating payment info:', message)
      throw error instanceof Error ? error : new Error(message)
    }
  }

  /**
   * Merge and update shipping info
   */
  static async updateShippingInfo(
    orderId: string,
    shippingData: NonNullable<CMSOrder['shipping']>
  ): Promise<CMSOrder> {
    try {
      const supabase = getSupabaseAdmin()
      const { data: existing, error: fetchError } = await supabase
        .from('orders')
        .select('shipping')
        .eq('id', orderId)
        .single()

      if (fetchError) {
        if (isMissingOrderColumnError(fetchError, 'shipping')) {
          const fallbackOrder = await this.getById(orderId)
          if (fallbackOrder) return fallbackOrder
        }
        throw new Error(formatSupabaseError(fetchError))
      }

      const mergedShipping: Record<string, unknown> = {
        ...(existing?.shipping || {}),
      }
      for (const [key, value] of Object.entries(shippingData)) {
        if (value !== undefined) {
          mergedShipping[key] = value
        }
      }

      return await updateOrderWithFallback(orderId, {
        shipping: mergedShipping,
        updated_at: new Date().toISOString(),
      })
    } catch (error) {
      const message = formatSupabaseError(error)
      console.error('[Supabase] Error updating shipping info:', message)
      throw error instanceof Error ? error : new Error(message)
    }
  }

  /**
   * Update invoice details
   */
  static async updateInvoiceDetails(
    orderId: string,
    invoiceDetails: {
      zohoInvoiceId?: string
      zohoInvoiceNumber?: string
      zohoInvoiceUrl?: string
      invoiceShareLink?: string
    }
  ): Promise<CMSOrder> {
    try {
      return await updateOrderWithFallback(orderId, {
        zoho_invoice_id: invoiceDetails.zohoInvoiceId ?? null,
        zoho_invoice_number: invoiceDetails.zohoInvoiceNumber ?? null,
        zoho_invoice_url: invoiceDetails.zohoInvoiceUrl ?? null,
        invoice_share_link: invoiceDetails.invoiceShareLink ?? null,
        updated_at: new Date().toISOString(),
      })
    } catch (error) {
      const message = formatSupabaseError(error)
      console.error('[Supabase] Error updating invoice details:', message)
      throw error instanceof Error ? error : new Error(message)
    }
  }

  /**
   * Soft delete order by setting status to cancelled
   */
  static async cancel(orderId: string): Promise<CMSOrder> {
    return this.updateStatus(orderId, 'cancelled')
  }

  /**
   * Get legal policies from Supabase
   */
  static async getPolicies(): Promise<CMSPolicy | null> {
    return SettingsService.getPolicies()
  }
}

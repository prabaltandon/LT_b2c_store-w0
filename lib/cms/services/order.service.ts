/**
 * Order Service
 * Handles all order-related CMS operations
 * Provides methods for reading and writing order data
 */

import { cmsFetch, getCmsWriteClient } from '../config/client'
import type { CMSOrder, CMSOrderItem, CMSAddress, CMSPaymentInfo } from '../types'
import {
  GET_ORDER_BY_ID,
  GET_ORDERS_BY_CLERK_ID,
  GET_ORDER_BY_NUMBER,
  GET_RECENT_ORDERS,
} from '../queries/groq'

export class OrderService {
  /**
   * Get order by ID
   */
  static async getById(orderId: string, tags?: string[]): Promise<CMSOrder | null> {
    try {
      const order = await cmsFetch<CMSOrder>({
        query: GET_ORDER_BY_ID,
        params: { orderId },
        tags: tags || ['orders', `order-${orderId}`],
      })
      return order || null
    } catch (error) {
      console.error('[CMS] Error fetching order by ID:', error)
      throw error
    }
  }

  /**
   * Get all orders by user (clerk ID)
   */
  static async getByClerkId(clerkId: string, tags?: string[]): Promise<CMSOrder[]> {
    try {
      const orders = await cmsFetch<CMSOrder[]>({
        query: GET_ORDERS_BY_CLERK_ID,
        params: { clerkId },
        tags: tags || ['orders', `user-orders-${clerkId}`],
      })
      return orders || []
    } catch (error) {
      console.error('[CMS] Error fetching orders by clerk ID:', error)
      throw error
    }
  }

  /**
   * Get order by order number
   */
  static async getByOrderNumber(orderNumber: string, tags?: string[]): Promise<CMSOrder | null> {
    try {
      const order = await cmsFetch<CMSOrder>({
        query: GET_ORDER_BY_NUMBER,
        params: { orderNumber },
        tags: tags || ['orders', `order-${orderNumber}`],
      })
      return order || null
    } catch (error) {
      console.error('[CMS] Error fetching order by number:', error)
      throw error
    }
  }

  /**
   * Get recent orders
   */
  static async getRecent(tags?: string[]): Promise<CMSOrder[]> {
    try {
      const orders = await cmsFetch<CMSOrder[]>({
        query: GET_RECENT_ORDERS,
        tags: tags || ['orders', 'orders-recent'],
      })
      return orders || []
    } catch (error) {
      console.error('[CMS] Error fetching recent orders:', error)
      throw error
    }
  }

  /**
   * Create a new order
   */
  static async create(orderData: Omit<CMSOrder, '_id' | '_type' | 'createdAt' | 'updatedAt'>): Promise<CMSOrder> {
    try {
      const client = getCmsWriteClient()
      const timestamp = new Date().toISOString()

      const newOrder = {
        _type: 'order',
        ...orderData,
        createdAt: timestamp,
        updatedAt: timestamp,
      }

      const result = await client.create(newOrder)
      console.log('[CMS] Order created successfully:', result._id)
      return result as CMSOrder
    } catch (error) {
      console.error('[CMS] Error creating order:', error)
      throw error
    }
  }

  /**
   * Update order status
   */
  static async updateStatus(orderId: string, status: CMSOrder['status'], tags?: string[]): Promise<CMSOrder> {
    try {
      const client = getCmsWriteClient()
      const updatedOrder = await client
        .patch(orderId)
        .set({
          status,
          updatedAt: new Date().toISOString(),
        })
        .commit()

      // Revalidate cache tags
      if (tags) {
        // Note: revalidateTag would be called from Next.js server action
      }

      console.log('[CMS] Order status updated:', orderId, status)
      return updatedOrder as CMSOrder
    } catch (error) {
      console.error('[CMS] Error updating order status:', error)
      throw error
    }
  }

  /**
   * Update payment info
   */
  static async updatePaymentInfo(
    orderId: string,
    paymentInfo: Partial<CMSPaymentInfo>,
    tags?: string[]
  ): Promise<CMSOrder> {
    try {
      const client = getCmsWriteClient()
      const updatedOrder = await client
        .patch(orderId)
        .set({
          payment: paymentInfo,
          updatedAt: new Date().toISOString(),
        })
        .commit()

      console.log('[CMS] Order payment info updated:', orderId)
      return updatedOrder as CMSOrder
    } catch (error) {
      console.error('[CMS] Error updating payment info:', error)
      throw error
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
      const client = getCmsWriteClient()
      const updatedOrder = await client
        .patch(orderId)
        .set({
          ...invoiceDetails,
          updatedAt: new Date().toISOString(),
        })
        .commit()

      console.log('[CMS] Order invoice details updated:', orderId)
      return updatedOrder as CMSOrder
    } catch (error) {
      console.error('[CMS] Error updating invoice details:', error)
      throw error
    }
  }

  /**
   * Delete order (soft delete by setting status to cancelled)
   */
  static async cancel(orderId: string): Promise<CMSOrder> {
    try {
      return await this.updateStatus(orderId, 'cancelled')
    } catch (error) {
      console.error('[CMS] Error cancelling order:', error)
      throw error
    }
  }

  /**
   * Get policies
   */
  static async getPolicies() {
    try {
      const query = `*[_type == "policy" && slug.current == "policies"][0] {
        _id,
        _type,
        title,
        slug,
        refundPolicy,
        shippingPolicy,
        privacyPolicy,
        termsOfService
      }`
      const policies = await cmsFetch({
        query,
        tags: ['policies'],
      })
      return policies || null
    } catch (error) {
      console.error('[CMS] Error fetching policies:', error)
      return null
    }
  }
}

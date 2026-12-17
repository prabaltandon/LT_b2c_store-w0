/**
 * Review Service (Supabase)
 * Handles reading and writing product reviews in PostgreSQL.
 */

import crypto from 'crypto'
import { getSupabaseAdmin, getSupabasePublic } from '@/lib/supabase/client'
import { mapReviewRow } from '@/lib/supabase/mappers'
import type { CMSProductReview } from '../types'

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

function isMissingColumnError(err: any, columnName: string): boolean {
  if (!err) return false
  const msg = String(err.message || '')
  return (
    (err.code === '42703' || err.code === 'PGRST204') &&
    msg.includes(columnName)
  )
}

function extractPlainTextFromComment(comment: unknown): string {
  if (typeof comment === 'string') return comment
  if (Array.isArray(comment)) {
    return comment
      .map((block: any) =>
        Array.isArray(block?.children)
          ? block.children.map((child: any) => child?.text || '').join('')
          : typeof block === 'string'
            ? block
            : ''
      )
      .filter(Boolean)
      .join('\n')
  }
  return String(comment ?? '')
}

async function resolveSupabaseUserId(clerkId?: string): Promise<string | null> {
  if (!clerkId) return null
  const supabase = getSupabaseAdmin()
  const { data } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_id', clerkId)
    .maybeSingle()

  return data?.id || null
}

export class ReviewService {
  /**
   * Get all reviews for a product
   */
  static async getReviewsByProductId(productId: string): Promise<CMSProductReview[]> {
    try {
      const supabase = getSupabasePublic()
      const { data, error } = await supabase
        .from('product_reviews')
        .select('*')
        .eq('product_id', productId)
        .order('created_at', { ascending: true })

      if (error) {
        throw new Error(`Supabase product_reviews query failed: ${formatSupabaseError(error)}`)
      }
      return (data || []).map(mapReviewRow)
    } catch (error) {
      console.error('[Supabase] Error fetching reviews:', formatSupabaseError(error))
      throw error instanceof Error ? error : new Error(formatSupabaseError(error))
    }
  }

  /**
   * Add a review to a product, adapting to schema variants across environments
   */
  static async addReview(
    productId: string,
    review: Omit<CMSProductReview, '_key'> & { clerkId?: string }
  ): Promise<CMSProductReview> {
    try {
      const supabase = getSupabaseAdmin()
      const payload: Record<string, any> = {
        id: crypto.randomUUID(),
        product_id: productId,
        clerk_id: review.clerkId || null,
        rating: review.rating,
        comment: review.comment,
        customer_name: review.customerName,
        email: review.email,
        created_at: review.createdAt || new Date().toISOString(),
      }

      let triedUserId = false
      let triedOmitId = false
      let triedPlainComment = false

      for (let attempt = 0; attempt < 5; attempt++) {
        const { data, error } = await supabase
          .from('product_reviews')
          .insert(payload)
          .select('*')
          .single()

        if (!error) {
          return mapReviewRow(data)
        }

        // Adapt when table uses `user_id` (FK to `users.id`) or lacks `clerk_id`
        if ('clerk_id' in payload && isMissingColumnError(error, 'clerk_id')) {
          delete payload.clerk_id
          if (!triedUserId) {
            triedUserId = true
            const resolvedUserId = await resolveSupabaseUserId(review.clerkId)
            if (resolvedUserId) {
              payload.user_id = resolvedUserId
            }
          }
          continue
        }

        if ('user_id' in payload && isMissingColumnError(error, 'user_id')) {
          delete payload.user_id
          continue
        }

        if ('email' in payload && isMissingColumnError(error, 'email')) {
          delete payload.email
          continue
        }

        // Adapt if `id` is integer/bigint identity rather than text/uuid
        if (!triedOmitId && 'id' in payload && error.code === '22P02') {
          const msg = String(error.message || '').toLowerCase()
          if (msg.includes('bigint') || msg.includes('integer') || msg.includes('int4') || msg.includes('int8')) {
            triedOmitId = true
            delete payload.id
            continue
          }
        }

        // Adapt if `comment` is text/varchar rather than jsonb
        if (
          !triedPlainComment &&
          Array.isArray(payload.comment) &&
          (error.code === '22P02' || error.code === '42804' || error.code === '42883')
        ) {
          triedPlainComment = true
          payload.comment = extractPlainTextFromComment(review.comment)
          continue
        }

        throw new Error(`Supabase product_reviews insert failed: ${formatSupabaseError(error)}`)
      }

      throw new Error('Supabase product_reviews insert failed after schema compatibility retries')
    } catch (error) {
      console.error('[Supabase] Error adding review:', formatSupabaseError(error))
      throw error instanceof Error ? error : new Error(formatSupabaseError(error))
    }
  }

  /**
   * Convert plain text comment to PortableText-compatible block format
   */
  static convertCommentToBlocks(text: string): any[] {
    const blockId = crypto.randomBytes(6).toString('hex')
    const spanId = crypto.randomBytes(6).toString('hex')

    return [
      {
        _type: 'block',
        _key: blockId,
        style: 'normal',
        markDefs: [],
        children: [
          {
            _type: 'span',
            _key: spanId,
            marks: [],
            text,
          },
        ],
      },
    ]
  }

  /**
   * Get average rating for a product
   */
  static async getAverageRating(productId: string): Promise<{ average: number; count: number }> {
    const reviews = await this.getReviewsByProductId(productId)
    if (reviews.length === 0) {
      return { average: 0, count: 0 }
    }

    const totalRating = reviews.reduce((sum, review) => sum + (review.rating || 0), 0)
    const average = Number((totalRating / reviews.length).toFixed(1))
    return { average, count: reviews.length }
  }
}

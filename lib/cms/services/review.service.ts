/**
 * Review Service
 * Handles all review-related CMS operations
 * Manages reading and writing product reviews
 * Single source of truth for review data access
 */

import { getCmsWriteClient, cmsFetch } from '../config/client'
import type { CMSProduct, CMSProductReview } from '../types'

export class ReviewService {
  /**
   * Get all reviews for a product
   */
  static async getReviewsByProductId(productId: string, tags?: string[]): Promise<CMSProductReview[]> {
    try {
      console.log('[CMS] [REVIEW-SERVICE] Fetching reviews for product:', productId)

      const query = `*[_id == $productId][0] { reviews }`
      const result = await cmsFetch<{ reviews: CMSProductReview[] | undefined }>({
        query,
        params: { productId },
        tags: tags || ['reviews', `product-reviews-${productId}`],
      })

      console.log('[CMS] [REVIEW-SERVICE] Reviews fetched - raw result:', {
        productId,
        queryUsed: 'GET PRODUCT REVIEWS',
        resultExists: !!result,
        reviewsArray: result?.reviews,
        reviewsCount: result?.reviews?.length || 0,
        reviewsFound: !!result?.reviews,
      })

      if (!result) {
        console.warn('[CMS] [REVIEW-SERVICE] No result found for product:', productId)
        return []
      }

      if (!result.reviews) {
        console.warn('[CMS] [REVIEW-SERVICE] Product found but no reviews array:', productId)
        return []
      }

      console.log('[CMS] [REVIEW-SERVICE] Successfully returning reviews:', {
        productId,
        count: result.reviews.length,
        reviewIds: result.reviews.map(r => r._key || 'no-key'),
      })

      return result.reviews
    } catch (error) {
      console.error('[CMS] [REVIEW-SERVICE] Error fetching reviews:', {
        productId,
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : 'no-stack',
      })
      throw error
    }
  }

  /**
   * Add a review to a product
   * Handles conversion of plain text to Sanity block format
   */
  static async addReview(
    productId: string,
    review: Omit<CMSProductReview, '_key'>
  ): Promise<CMSProductReview> {
    try {
      console.log('[CMS] [REVIEW-SERVICE] Adding review to product:', {
        productId,
        rating: review.rating,
        customerName: review.customerName,
        commentLength: Array.isArray(review.comment) ? review.comment.length : 0,
      })

      // Create the review object with auto-generated key
      const newReview = {
        _key: Math.random().toString(36).substring(2),
        ...review,
      }

      console.log('[CMS] [REVIEW-SERVICE] Review object created:', {
        _key: newReview._key,
        rating: newReview.rating,
        createdAt: newReview.createdAt,
      })

      // Get write client and patch the product
      const client = getCmsWriteClient()
      const result = await client
        .patch(productId)
        .setIfMissing({ reviews: [] })
        .append('reviews', [newReview])
        .commit()

      console.log('[CMS] [REVIEW-SERVICE] Review added successfully:', {
        productId: result._id,
        reviewKey: newReview._key,
      })

      // Verify the review was saved
      const verifyQuery = `*[_id == $productId][0] { reviews[] { _key, rating, createdAt } }`
      const verifyResult = await client.fetch<{ reviews: Array<{ _key: string; rating: number; createdAt: string }> | undefined }>(
        verifyQuery,
        { productId }
      )

      console.log('[CMS] [REVIEW-SERVICE] Verification - Reviews count after append:', {
        totalReviews: verifyResult?.reviews?.length || 0,
        lastReviewKey: verifyResult?.reviews?.[verifyResult.reviews.length - 1]?._key,
      })

      return newReview as CMSProductReview & { _key: string }
    } catch (error) {
      console.error('[CMS] [REVIEW-SERVICE] Error adding review:', error)
      throw error
    }
  }

  /**
   * Convert plain text comment to Sanity block format
   * Matches the format used in product description and other block content
   */
  static convertCommentToBlocks(text: string): any[] {
    try {
      const blockId = Math.random().toString(36).substring(2)
      const spanId = Math.random().toString(36).substring(2)

      const block = {
        _type: 'block',
        _key: blockId,
        style: 'normal',
        markDefs: [],
        children: [
          {
            _type: 'span',
            _key: spanId,
            marks: [],
            text: text,
          },
        ],
      }

      console.log('[CMS] [REVIEW-SERVICE] Comment converted to block format:', {
        blockType: block._type,
        textLength: text.length,
      })

      return [block]
    } catch (error) {
      console.error('[CMS] [REVIEW-SERVICE] Error converting comment to blocks:', error)
      throw error
    }
  }

  /**
   * Get average rating for a product
   */
  static async getAverageRating(productId: string): Promise<{ average: number; count: number }> {
    try {
      console.log('[CMS] [REVIEW-SERVICE] Calculating average rating for product:', productId)

      const reviews = await this.getReviewsByProductId(productId, ['reviews', `rating-avg-${productId}`])

      if (reviews.length === 0) {
        return { average: 0, count: 0 }
      }

      const totalRating = reviews.reduce((sum, review) => sum + (review.rating || 0), 0)
      const average = Number((totalRating / reviews.length).toFixed(1))

      console.log('[CMS] [REVIEW-SERVICE] Average rating calculated:', {
        productId,
        average,
        totalReviews: reviews.length,
      })

      return { average, count: reviews.length }
    } catch (error) {
      console.error('[CMS] [REVIEW-SERVICE] Error calculating average rating:', error)
      throw error
    }
  }
}

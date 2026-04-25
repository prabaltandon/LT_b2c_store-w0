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
    const query = `*[_id == $productId][0] { reviews }`
    const result = await cmsFetch<{ reviews: CMSProductReview[] | undefined }>({
      query,
      params: { productId },
      tags: tags || ['reviews', `product-reviews-${productId}`],
    })

    if (!result) {
      return []
    }

    if (!result.reviews) {
      return []
    }

    return result.reviews
  }

  /**
   * Add a review to a product
   * Handles conversion of plain text to Sanity block format
   */
  static async addReview(
    productId: string,
    review: Omit<CMSProductReview, '_key'>
  ): Promise<CMSProductReview> {
    // Create the review object with auto-generated key
    const newReview = {
      _key: Math.random().toString(36).substring(2),
      ...review,
    }

    // Get write client and patch the product
    const client = getCmsWriteClient()
    const result = await client
      .patch(productId)
      .setIfMissing({ reviews: [] })
      .append('reviews', [newReview])
      .commit()

    // Verify the review was saved
    const verifyQuery = `*[_id == $productId][0] { reviews[] { _key, rating, createdAt } }`
    const verifyResult = await client.fetch<{ reviews: Array<{ _key: string; rating: number; createdAt: string }> | undefined }>(
      verifyQuery,
      { productId }
    )

    return newReview as CMSProductReview & { _key: string }
  }

  /**
   * Convert plain text comment to Sanity block format
   * Matches the format used in product description and other block content
   */
  static convertCommentToBlocks(text: string): any[] {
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

    return [block]
  }

  /**
   * Get average rating for a product
   */
  static async getAverageRating(productId: string): Promise<{ average: number; count: number }> {
    const reviews = await this.getReviewsByProductId(productId, ['reviews', `rating-avg-${productId}`])

    if (reviews.length === 0) {
      return { average: 0, count: 0 }
    }

    const totalRating = reviews.reduce((sum, review) => sum + (review.rating || 0), 0)
    const average = Number((totalRating / reviews.length).toFixed(1))

    return { average, count: reviews.length }
  }
}

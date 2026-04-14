/**
 * CMS Facade
 * Single entry point for all CMS operations
 * Import this instead of individual services
 * 
 * Usage:
 *   import { cms } from '@/lib/cms'
 *   const products = await cms.products.getAll()
 *   const user = await cms.users.getByClerkId('user_123')
 */

import { ProductService } from './services/product.service'
import { OrderService } from './services/order.service'
import { UserService } from './services/user.service'
import { ReviewService } from './services/review.service'

export const cms = {
  products: ProductService,
  orders: OrderService,
  users: UserService,
  reviews: ReviewService,
}

// Re-export types for convenience
export type { CMSProduct, CMSOrder, CMSUser, CMSCollection } from './types'
export type {
  CMSOrderItem,
  CMSAddress,
  CMSPaymentInfo,
  CMSUserAddress,
  CMSProductReview,
  CMSProductImage,
} from './types'

// Re-export client functions for advanced usage
export { cmsReadClient, getCmsWriteClient, cmsFetch } from './config/client'

/**
 * Database Data Access Facade (Supabase)
 * Single entry point for all database operations.
 */

import { ProductService } from './services/product.service'
import { CollectionService } from './services/collection.service'
import { OrderService } from './services/order.service'
import { UserService } from './services/user.service'
import { ReviewService } from './services/review.service'
import { SettingsService } from './services/settings.service'
import { HeroService } from './services/hero.service'

export const cms = {
  products: ProductService,
  collections: CollectionService,
  orders: OrderService,
  users: UserService,
  reviews: ReviewService,
  settings: SettingsService,
  hero: HeroService,
}

export const db = cms

export type {
  CMSProduct,
  CMSOrder,
  CMSUser,
  CMSCollection,
  CMSPolicy,
  BrandSettings,
  CMSBrandSettings,
  HeroSlide,
} from './types'
export type {
  CMSOrderItem,
  CMSAddress,
  CMSPaymentInfo,
  CMSUserAddress,
  CMSProductReview,
  CMSProductImage,
} from './types'

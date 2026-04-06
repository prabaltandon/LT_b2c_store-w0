/**
 * DEPRECATED: Sanity Queries Compatibility Layer
 * These functions are maintained for backward compatibility.
 * New code should import from @/lib/cms instead.
 *
 * This file re-exports the CMS service functions using their original names
 * to avoid breaking existing code while the migration happens.
 */

import { cms } from './cms'
import { Product, User, Order, Collection, Policy } from './cms/types'

// Type exports for backward compatibility
export type SanityProduct = Product
export type SanityHeroSection = Collection
export type SanityCollection = Collection
export type SanityBrandSettings = any
export type SanityPolicy = Policy
export interface ProductReview {
  rating: number
  comment: any[]
  customerName: string
  email: string
  createdAt: string
}

/**
 * @deprecated Use cms.products.getAll() from @/lib/cms instead
 */
export async function getAllProducts() {
  return cms.products.getAll()
}

/**
 * @deprecated Use cms.products.getByGender() from @/lib/cms instead
 */
export async function getProductsByGender(gender: string) {
  return cms.products.getByGender(gender)
}

/**
 * @deprecated Use cms.products.getFeatured() from @/lib/cms instead
 */
export async function getFeaturedProducts() {
  return cms.products.getFeatured()
}

/**
 * @deprecated Use cms.products.getBySlug() from @/lib/cms instead
 */
export async function getProductBySlug(slug: string) {
  return cms.products.getBySlug(slug)
}

/**
 * @deprecated Use cms.products.getByCategory() from @/lib/cms instead
 */
export async function getHeroSection(slug: string) {
  return cms.products.getByCategory(slug)
}

/**
 * @deprecated Use cms.products.getCollections() from @/lib/cms instead
 */
export async function getAllCollections() {
  return cms.products.getCollections()
}

/**
 * @deprecated Use cms.products.getCollectionBySlug() from @/lib/cms instead
 */
export async function getCollectionBySlug(slug: string) {
  return cms.products.getCollectionBySlug(slug)
}

/**
 * @deprecated Use cms.users.getBrandSettings() from @/lib/cms instead
 */
export async function getBrandSettings() {
  try {
    return await cms.users.getProfile('brand')
  } catch {
    return null
  }
}

/**
 * @deprecated Use cms.orders.getPolicies() from @/lib/cms instead
 */
export async function getPolicies(): Promise<Policy | null> {
  try {
    return await cms.orders.getPolicies()
  } catch {
    return null
  }
}

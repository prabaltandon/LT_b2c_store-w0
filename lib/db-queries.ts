/**
 * Supabase Database Query Helpers
 * Single query module for products, collections, brand settings, and policies.
 */

import { cms } from './cms'
import type {
  CMSProduct,
  CMSCollection,
  CMSBrandSettings,
  CMSPolicy,
} from './cms/types'

export type Product = CMSProduct
export type Collection = CMSCollection
export type BrandSettings = CMSBrandSettings & {
  brandLogo?: { asset: { _ref: string; url: string } }
  brandDescription?: any[]
  philosophyImage?: { asset: { _ref: string; url: string } }
}
export type Policy = CMSPolicy

export interface ProductReview {
  rating: number
  comment: any[]
  customerName: string
  email: string
  createdAt: string
}

export async function getAllProducts() {
  return cms.products.getAll()
}

export async function getProductsByGender(gender: string) {
  return cms.products.getByGender(gender)
}

export async function getFeaturedProducts() {
  return cms.products.getFeatured()
}

export async function getProductBySlug(slug: string) {
  return cms.products.getBySlug(slug)
}

export async function getHeroSection(slug: string) {
  return cms.products.getByCategory(slug)
}

export async function getAllCollections() {
  return cms.collections.getAll()
}

export async function getCollectionBySlug(slug: string) {
  return cms.collections.getBySlug(slug)
}

export async function getBrandSettings(): Promise<BrandSettings | null> {
  return cms.settings.getBrandSettings()
}

export async function getPolicies(): Promise<Policy | null> {
  return cms.settings.getPolicies()
}

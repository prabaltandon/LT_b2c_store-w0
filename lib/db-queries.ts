/**
 * Supabase Database Query Helpers
 * Single query module for products, collections, brand settings, and policies.
 */

import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import { cms } from './cms'
import { isSupabaseConfigured } from './supabase/client'
import type {
  CMSProduct,
  CMSCollection,
  CMSBrandSettings,
  CMSPolicy,
  HeroSlide,
} from './cms/types'

export type Product = CMSProduct
export type Collection = CMSCollection
export type BrandSettings = CMSBrandSettings & {
  brandLogo?: { asset: { _ref: string; url: string } }
  brandDescription?: any[]
  philosophyImage?: { asset: { _ref: string; url: string } }
}
export type Policy = CMSPolicy
export type { HeroSlide }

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

export async function getHeroSlides(): Promise<HeroSlide[]> {
  return cms.hero.getActiveSlides()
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

const fetchCachedBrandSettings = unstable_cache(
  async () => cms.settings.getBrandSettings(),
  ['brand-settings'],
  { revalidate: 300, tags: ['brand-settings'] }
)

const fetchCachedPolicies = unstable_cache(
  async () => cms.settings.getPolicies(),
  ['policies'],
  { revalidate: 300, tags: ['policies'] }
)

export const getBrandSettings = cache(async (): Promise<BrandSettings | null> => {
  if (!isSupabaseConfigured()) {
    return null
  }
  return fetchCachedBrandSettings()
})

export const getPolicies = cache(async (): Promise<Policy | null> => {
  if (!isSupabaseConfigured()) {
    return null
  }
  return fetchCachedPolicies()
})

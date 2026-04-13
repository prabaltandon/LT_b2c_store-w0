/**
 * DEPRECATED: Sanity Queries Compatibility Layer
 * These functions are maintained for backward compatibility.
 * New code should import from @/lib/cms instead.
 *
 * This file re-exports the CMS service functions using their original names
 * to avoid breaking existing code while the migration happens.
 * 
 * v2: Collections use cmsFetch directly
 */

import { cms } from './cms'
import { cmsFetch } from './cms/config/client'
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
 * @deprecated Fetch collections directly from CMS
 */
export async function getAllCollections() {
  try {
    const query = `*[_type == "collection"] | order(name asc) {
      _id,
      _type,
      name,
      title,
      slug,
      description,
      image,
      fallbackImage,
      _createdAt
    }`
    return await cmsFetch<Collection[]>({
      query,
      tags: ['collections'],
    })
  } catch (error) {
    console.error('[CMS] Error fetching collections:', error)
    return []
  }
}

/**
 * @deprecated Fetch collection by slug directly from CMS
 */
export async function getCollectionBySlug(slug: string) {
  try {
    // First, fetch the collection with product references
    const collectionQuery = `*[_type == "collection" && slug.current == $slug][0] {
      _id,
      _type,
      name,
      title,
      slug,
      description,
      image,
      products,
      _createdAt
    }`
    
    const collection = await cmsFetch<any>({
      query: collectionQuery,
      params: { slug },
      tags: ['collections', `collection-${slug}`],
    })

    if (!collection) return null

    console.log("[v0] Collection fetched:", {
      title: collection.title,
      productsCount: collection.products?.length,
      firstProduct: collection.products?.[0]
    })

    // If products exist and are references, fetch the actual product details
    if (collection.products && collection.products.length > 0) {
      const productIds = collection.products
        .map((p: any) => typeof p === 'string' ? p : p._ref)
        .filter(Boolean)

      console.log("[v0] Extracting product IDs:", productIds)

      if (productIds.length > 0) {
        const productsQuery = `*[_id in $ids] {
          _id,
          _type,
          id,
          name,
          slug,
          price,
          color,
          category,
          gender,
          featured,
          image,
          images,
          fallbackImage,
          productDescription,
          designDescription,
          fabricQuality,
          whyYouWillLoveIt,
          stylingSuggestions,
          sizeGuide,
          washCare,
          perfectFor,
          materials,
          sizeInventory,
          amazonLink,
          reviews,
          _createdAt,
          _updatedAt
        }`

        const products = await cmsFetch<any[]>({
          query: productsQuery,
          params: { ids: productIds },
          tags: ['products'],
        })

        console.log("[v0] Products fetched from IDs:", products?.length)

        return {
          ...collection,
          products: products || []
        }
      }
    }

    return {
      ...collection,
      products: []
    }
  } catch (error) {
    console.error('[CMS] Error fetching collection by slug:', error)
    return null
  }
}

/**
 * @deprecated Use cms.orders.getPolicies() from @/lib/cms instead
 */
export async function getBrandSettings() {
  try {
    const query = `*[_type == "brandSettings"][0] {
      _id,
      _type,
      brandName,
      logo,
      contactEmail,
      phone,
      address,
      socialLinks,
      brandDescription,
      philosophyImage,
      _createdAt,
      _updatedAt
    }`
    return await cmsFetch<any>({
      query,
      tags: ['brand-settings'],
    })
  } catch (error) {
    console.error('[CMS] Error fetching brand settings:', error)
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

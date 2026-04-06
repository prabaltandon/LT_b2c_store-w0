/**
 * Product Service
 * Handles all product-related CMS operations
 * Single source of truth for product data access
 */

import { cmsFetch } from '../config/client'
import type { CMSProduct } from '../types'
import {
  GET_PRODUCT_BY_SLUG,
  GET_PRODUCTS_BY_CATEGORY,
  GET_PRODUCTS_BY_GENDER,
  GET_ALL_PRODUCTS,
  GET_FEATURED_PRODUCTS,
  GET_PRODUCT_COLORS_BY_CATEGORY,
  SEARCH_PRODUCTS,
} from '../queries/groq'

export class ProductService {
  /**
   * Get a single product by slug
   */
  static async getBySlug(slug: string, tags?: string[]): Promise<CMSProduct | null> {
    try {
      const product = await cmsFetch<CMSProduct>({
        query: GET_PRODUCT_BY_SLUG,
        params: { slug },
        tags: tags || ['products', `product-${slug}`],
      })
      return product || null
    } catch (error) {
      console.error('[CMS] Error fetching product by slug:', error)
      throw error
    }
  }

  /**
   * Get all products by category
   */
  static async getByCategory(category: string, tags?: string[]): Promise<CMSProduct[]> {
    try {
      const products = await cmsFetch<CMSProduct[]>({
        query: GET_PRODUCTS_BY_CATEGORY,
        params: { category },
        tags: tags || ['products', `products-${category}`],
      })
      return products || []
    } catch (error) {
      console.error('[CMS] Error fetching products by category:', error)
      throw error
    }
  }

  /**
   * Get all products by gender
   */
  static async getByGender(gender: string, tags?: string[]): Promise<CMSProduct[]> {
    try {
      const products = await cmsFetch<CMSProduct[]>({
        query: GET_PRODUCTS_BY_GENDER,
        params: { gender },
        tags: tags || ['products', `products-${gender}`],
      })
      return products || []
    } catch (error) {
      console.error('[CMS] Error fetching products by gender:', error)
      throw error
    }
  }

  /**
   * Get all products
   */
  static async getAll(tags?: string[]): Promise<CMSProduct[]> {
    try {
      const products = await cmsFetch<CMSProduct[]>({
        query: GET_ALL_PRODUCTS,
        tags: tags || ['products', 'products-all'],
      })
      return products || []
    } catch (error) {
      console.error('[CMS] Error fetching all products:', error)
      throw error
    }
  }

  /**
   * Get featured products
   */
  static async getFeatured(tags?: string[]): Promise<CMSProduct[]> {
    try {
      const products = await cmsFetch<CMSProduct[]>({
        query: GET_FEATURED_PRODUCTS,
        tags: tags || ['products', 'products-featured'],
      })
      return products || []
    } catch (error) {
      console.error('[CMS] Error fetching featured products:', error)
      throw error
    }
  }

  /**
   * Get available colors for a category
   */
  static async getColorsByCategory(category: string, tags?: string[]): Promise<string[]> {
    try {
      const results = await cmsFetch<Array<{ color: string }>>({
        query: GET_PRODUCT_COLORS_BY_CATEGORY,
        params: { category },
        tags: tags || [`product-colors-${category}`],
      })
      return results?.map((item) => item.color) || []
    } catch (error) {
      console.error('[CMS] Error fetching product colors:', error)
      throw error
    }
  }

  /**
   * Search products
   */
  static async search(searchTerm: string, tags?: string[]): Promise<CMSProduct[]> {
    try {
      const products = await cmsFetch<CMSProduct[]>({
        query: SEARCH_PRODUCTS,
        params: { search: searchTerm },
        tags: tags || ['products', 'products-search'],
      })
      return products || []
    } catch (error) {
      console.error('[CMS] Error searching products:', error)
      throw error
    }
  }

  /**
   * Get product by ID
   */
  static async getById(productId: string, tags?: string[]): Promise<CMSProduct | null> {
    try {
      const product = await cmsFetch<CMSProduct>({
        query: `*[_type == "product" && _id == $id][0] { _id, id, name, slug, price, color, category, gender, featured, image, images, fallbackImage }`,
        params: { id: productId },
        tags: tags || ['products', `product-${productId}`],
      })
      return product || null
    } catch (error) {
      console.error('[CMS] Error fetching product by ID:', error)
      throw error
    }
  }
}

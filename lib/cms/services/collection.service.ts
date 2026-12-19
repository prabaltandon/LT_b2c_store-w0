/**
 * Collection Service (Supabase)
 * Handles all collection queries against PostgreSQL in Supabase.
 */

import { getSupabaseReader } from '@/lib/supabase/client'
import { mapCollectionRow } from '@/lib/supabase/mappers'
import { mapProductsWithImages } from './product.service'
import type { CMSCollection, CMSProduct } from '../types'

export class CollectionService {
  /**
   * Get all collections
   */
  static async getAll(): Promise<CMSCollection[]> {
    try {
      const supabase = getSupabaseReader()
      const { data, error } = await supabase
        .from('collections')
        .select('*')

      if (error) throw error
      return (data || [])
        .map((row) => mapCollectionRow(row))
        .sort((a, b) => (a.title || a.name || '').localeCompare(b.title || b.name || ''))
    } catch (error) {
      console.error('[Supabase] Error fetching collections:', error)
      return []
    }
  }

  /**
   * Get collection by slug including its ordered products
   */
  static async getBySlug(slug: string): Promise<CMSCollection | null> {
    try {
      const supabase = getSupabaseReader()
      const { data: collection, error } = await supabase
        .from('collections')
        .select('*')
        .eq('slug', slug)
        .maybeSingle()

      if (error) throw error
      if (!collection) return null

      const { data: links, error: linksError } = await supabase
        .from('collection_products')
        .select('position, products(*)')
        .eq('collection_id', collection.id)
        .order('position', { ascending: true })

      if (linksError) throw linksError

      const productRows = (links || [])
        .map((link: any) => link.products)
        .filter((p: any) => Boolean(p) && p.is_active !== false)
      const products: CMSProduct[] = await mapProductsWithImages(productRows)

      return mapCollectionRow(collection, products)
    } catch (error) {
      console.error('[Supabase] Error fetching collection by slug:', error)
      return null
    }
  }
}

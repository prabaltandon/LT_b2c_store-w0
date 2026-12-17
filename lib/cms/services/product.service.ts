/**
 * Product Service (Supabase)
 * Handles all product catalog queries against PostgreSQL in Supabase.
 */

import { getSupabasePublic } from '@/lib/supabase/client'
import { mapProductRow } from '@/lib/supabase/mappers'
import type { CMSProduct } from '../types'

function sanitizePostgrestFilterValue(value: string): string {
  // Strip PostgREST filter syntax characters to keep .or() filters safe
  return value.replace(/[(),.%*\\]/g, '').trim()
}

let hasProductImagesTable: boolean | null = null
let hasExternalIdColumn: boolean | null = null

function isMissingColumnError(err: any, columnName: string): boolean {
  if (!err) return false
  const msg = String(err.message || '')
  return (err.code === '42703' || err.code === 'PGRST204') && msg.includes(columnName)
}

function isInvalidSyntaxError(err: any): boolean {
  return err?.code === '22P02'
}

function looksLikeUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
}

async function fetchRelationalProductImages(productIds: string[]): Promise<Map<string, any[]>> {
  const map = new Map<string, any[]>()
  if (hasProductImagesTable === false || productIds.length === 0) {
    return map
  }

  try {
    const supabase = getSupabasePublic()
    const { data, error } = await supabase
      .from('product_images')
      .select('*')
      .in('product_id', productIds)

    if (error) {
      if (error.code === '42P01' || error.code === 'PGRST205') {
        hasProductImagesTable = false
      }
      return map
    }

    hasProductImagesTable = true
    const sorted = [...(data || [])].sort(
      (a, b) => (a.position ?? a.sort_order ?? 0) - (b.position ?? b.sort_order ?? 0)
    )
    for (const imgRow of sorted) {
      const list = map.get(imgRow.product_id) || []
      list.push(imgRow)
      map.set(imgRow.product_id, list)
    }
  } catch {
    // Ignore optional table lookup failures
  }

  return map
}

const CANDIDATE_SIZE_TABLES = [
  'product_sizes',
  'product_variants',
  'product_inventory',
  'size_inventory',
] as const

const missingSizeTables = new Set<string>()
let resolvedSizeTable: string | null = null

function hasInlineSizeInventory(row: any): boolean {
  const inline =
    row.size_inventory ??
    row.sizeInventory ??
    row.stock_by_size ??
    row.size_stock ??
    row.inventory ??
    row.variants ??
    row.sizes
  if (Array.isArray(inline) && inline.length > 0) return true
  if (inline && typeof inline === 'object' && Object.keys(inline).length > 0) return true
  if (typeof inline === 'string' && inline.trim().length > 2) return true
  return false
}

async function fetchRelationalProductSizes(rows: any[]): Promise<Map<string, any[]>> {
  const map = new Map<string, any[]>()
  const missingIds = rows
    .filter((row) => row?.id && !hasInlineSizeInventory(row))
    .map((row) => row.id)

  if (missingIds.length === 0) {
    return map
  }

  const tablesToTry = resolvedSizeTable
    ? [resolvedSizeTable]
    : CANDIDATE_SIZE_TABLES.filter((table) => !missingSizeTables.has(table))

  if (tablesToTry.length === 0) {
    return map
  }

  const supabase = getSupabasePublic()

  for (const table of tablesToTry) {
    try {
      const { data, error } = await supabase
        .from(table)
        .select('*')
        .in('product_id', missingIds)

      if (error) {
        if (error.code === '42P01' || error.code === 'PGRST205') {
          missingSizeTables.add(table)
        }
        continue
      }

      if (data && data.length > 0) {
        resolvedSizeTable = table
        for (const sizeRow of data) {
          const list = map.get(sizeRow.product_id) || []
          list.push(sizeRow)
          map.set(sizeRow.product_id, list)
        }
        return map
      }
    } catch {
      // Ignore optional relational size table lookup errors
    }
  }

  return map
}

export async function mapProductsWithImages(rows: any[]): Promise<CMSProduct[]> {
  if (rows.length === 0) return []
  const ids = rows.map((r) => r.id).filter(Boolean)
  const [galleryMap, sizeMap] = await Promise.all([
    fetchRelationalProductImages(ids),
    fetchRelationalProductSizes(rows),
  ])
  return rows.map((row) =>
    mapProductRow(
      row,
      row.product_reviews || [],
      galleryMap.get(row.id) || [],
      sizeMap.get(row.id) || []
    )
  )
}

export class ProductService {
  /**
   * Get a single product by slug
   */
  static async getBySlug(slug: string): Promise<CMSProduct | null> {
    try {
      const supabase = getSupabasePublic()
      const { data, error } = await supabase
        .from('products')
        .select('*, product_reviews(*)')
        .eq('slug', slug)
        .maybeSingle()

      if (error) throw error
      if (!data) return null
      const mapped = await mapProductsWithImages([data])
      return mapped[0] || null
    } catch (error) {
      console.error('[Supabase] Error fetching product by slug:', error)
      throw error
    }
  }

  /**
   * Get all products by category
   */
  static async getByCategory(category: string): Promise<CMSProduct[]> {
    try {
      const supabase = getSupabasePublic()
      const { data, error } = await supabase
        .from('products')
        .select('*, product_reviews(*)')
        .eq('category', category)
        .order('name', { ascending: true })

      if (error) throw error
      return mapProductsWithImages(data || [])
    } catch (error) {
      console.error('[Supabase] Error fetching products by category:', error)
      throw error
    }
  }

  /**
   * Get all products by gender
   */
  static async getByGender(gender: string): Promise<CMSProduct[]> {
    try {
      const supabase = getSupabasePublic()
      const { data, error } = await supabase
        .from('products')
        .select('*, product_reviews(*)')
        .eq('gender', gender)
        .order('name', { ascending: true })

      if (error) throw error
      return mapProductsWithImages(data || [])
    } catch (error) {
      console.error('[Supabase] Error fetching products by gender:', error)
      throw error
    }
  }

  /**
   * Get all products
   */
  static async getAll(): Promise<CMSProduct[]> {
    try {
      const supabase = getSupabasePublic()
      const { data, error } = await supabase
        .from('products')
        .select('*, product_reviews(*)')
        .order('name', { ascending: true })

      if (error) throw error
      return mapProductsWithImages(data || [])
    } catch (error) {
      console.error('[Supabase] Error fetching all products:', error)
      throw error
    }
  }

  /**
   * Get featured products
   */
  static async getFeatured(): Promise<CMSProduct[]> {
    try {
      const supabase = getSupabasePublic()
      const { data, error } = await supabase
        .from('products')
        .select('*, product_reviews(*)')
        .eq('featured', true)
        .order('name', { ascending: true })

      if (error) throw error
      return mapProductsWithImages(data || [])
    } catch (error) {
      console.error('[Supabase] Error fetching featured products:', error)
      throw error
    }
  }

  /**
   * Get available colors for a category
   */
  static async getColorsByCategory(category: string): Promise<string[]> {
    try {
      const supabase = getSupabasePublic()
      const { data, error } = await supabase
        .from('products')
        .select('color')
        .eq('category', category)

      if (error) throw error
      const colors = new Set<string>()
      for (const row of data || []) {
        if (row.color) colors.add(row.color)
      }
      return Array.from(colors)
    } catch (error) {
      console.error('[Supabase] Error fetching product colors:', error)
      throw error
    }
  }

  /**
   * Search products by name, color, or category
   */
  static async search(searchTerm: string): Promise<CMSProduct[]> {
    try {
      const cleaned = sanitizePostgrestFilterValue(searchTerm)
      if (!cleaned) return []

      const supabase = getSupabasePublic()
      const pattern = `%${cleaned}%`
      const { data, error } = await supabase
        .from('products')
        .select('*, product_reviews(*)')
        .or(`name.ilike.${pattern},color.ilike.${pattern},category.ilike.${pattern}`)
        .order('created_at', { ascending: false })
        .limit(20)

      if (error) throw error
      return mapProductsWithImages(data || [])
    } catch (error) {
      console.error('[Supabase] Error searching products:', error)
      throw error
    }
  }

  /**
   * Get product by ID, slug, or optional external_id
   */
  static async getById(productId: string): Promise<CMSProduct | null> {
    try {
      const cleaned = sanitizePostgrestFilterValue(productId)
      if (!cleaned) return null

      const supabase = getSupabasePublic()
      let row: any = null

      // 1. Try primary key `id` (ignore 22P02 when `id` is uuid and `cleaned` is a slug)
      const byId = await supabase
        .from('products')
        .select('*, product_reviews(*)')
        .eq('id', cleaned)
        .maybeSingle()

      if (byId.error) {
        if (!isInvalidSyntaxError(byId.error)) {
          throw byId.error
        }
      } else {
        row = byId.data
      }

      // 2. Fallback to `slug`
      if (!row) {
        const bySlug = await supabase
          .from('products')
          .select('*, product_reviews(*)')
          .eq('slug', cleaned)
          .maybeSingle()

        if (bySlug.error) {
          if (!isMissingColumnError(bySlug.error, 'slug')) {
            throw bySlug.error
          }
        } else {
          row = bySlug.data
        }
      }

      // 3. Fallback to optional `external_id` if supported by schema
      if (!row && hasExternalIdColumn !== false) {
        const byExternalId = await supabase
          .from('products')
          .select('*, product_reviews(*)')
          .eq('external_id', cleaned)
          .maybeSingle()

        if (byExternalId.error) {
          if (isMissingColumnError(byExternalId.error, 'external_id')) {
            hasExternalIdColumn = false
          } else {
            throw byExternalId.error
          }
        } else {
          hasExternalIdColumn = true
          row = byExternalId.data
        }
      }

      if (!row) return null
      const mapped = await mapProductsWithImages([row])
      return mapped[0] || null
    } catch (error) {
      console.error('[Supabase] Error fetching product by ID:', error)
      throw error
    }
  }

  /**
   * Get multiple products matching any of the provided IDs, slugs, or optional external_ids
   */
  static async getByIds(ids: string[]): Promise<CMSProduct[]> {
    try {
      const cleanedIds = Array.from(
        new Set(ids.map((id) => sanitizePostgrestFilterValue(id)).filter(Boolean))
      )

      if (cleanedIds.length === 0) return []

      const supabase = getSupabasePublic()
      const rowsById = new Map<string, any>()
      const matchedKeys = new Set<string>()

      const collectRows = (rows: any[] | null) => {
        for (const row of rows || []) {
          if (row?.id) rowsById.set(row.id, row)
          if (row?.id) matchedKeys.add(String(row.id))
          if (row?.slug) matchedKeys.add(String(row.slug))
          if (row?.external_id) matchedKeys.add(String(row.external_id))
        }
      }

      // 1. Match by `id` (retry with UUID-only subset if `id` is uuid and slugs triggered 22P02)
      const byId = await supabase
        .from('products')
        .select('*, product_reviews(*)')
        .in('id', cleanedIds)

      if (byId.error) {
        if (!isInvalidSyntaxError(byId.error)) {
          throw byId.error
        }
        const uuidIds = cleanedIds.filter(looksLikeUuid)
        if (uuidIds.length > 0) {
          const byUuid = await supabase
            .from('products')
            .select('*, product_reviews(*)')
            .in('id', uuidIds)
          if (byUuid.error) throw byUuid.error
          collectRows(byUuid.data)
        }
      } else {
        collectRows(byId.data)
      }

      // 2. Match remaining keys by `slug`
      const afterIdRemaining = cleanedIds.filter((id) => !matchedKeys.has(id))
      if (afterIdRemaining.length > 0) {
        const bySlug = await supabase
          .from('products')
          .select('*, product_reviews(*)')
          .in('slug', afterIdRemaining)

        if (bySlug.error) {
          if (!isMissingColumnError(bySlug.error, 'slug')) {
            throw bySlug.error
          }
        } else {
          collectRows(bySlug.data)
        }
      }

      // 3. Match remaining keys by optional `external_id`
      const afterSlugRemaining = cleanedIds.filter((id) => !matchedKeys.has(id))
      if (afterSlugRemaining.length > 0 && hasExternalIdColumn !== false) {
        const byExternalId = await supabase
          .from('products')
          .select('*, product_reviews(*)')
          .in('external_id', afterSlugRemaining)

        if (byExternalId.error) {
          if (isMissingColumnError(byExternalId.error, 'external_id')) {
            hasExternalIdColumn = false
          } else {
            throw byExternalId.error
          }
        } else {
          hasExternalIdColumn = true
          collectRows(byExternalId.data)
        }
      }

      return mapProductsWithImages(Array.from(rowsById.values()))
    } catch (error) {
      console.error('[Supabase] Error fetching products by IDs:', error)
      throw error
    }
  }
}

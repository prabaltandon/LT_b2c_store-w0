/**
 * Settings & Policies Service (Supabase)
 * Handles brand settings and legal policies stored in Supabase PostgreSQL.
 */

import { getSupabasePublic, getSupabaseReader, isSupabaseConfigured } from '@/lib/supabase/client'
import type { BrandSettings, CMSPolicy } from '../types'

const BRAND_SETTINGS_COLUMNS =
  'id, singleton_key, brand_name, brand_logo_url, brand_description, philosophy_image_url, updated_at'

function normalizePolicyField(value: unknown): any[] | string | undefined {
  if (value === null || value === undefined) return undefined
  if (Array.isArray(value)) return value.length > 0 ? value : undefined
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return undefined
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed)
        if (Array.isArray(parsed)) return parsed.length > 0 ? parsed : undefined
      } catch {
        // Return as plain string
      }
    }
    return trimmed
  }
  return undefined
}

export class SettingsService {
  /**
   * Get singleton brand settings row from Supabase (`singleton_key = 'default'`).
   * Returns null gracefully if the table or row does not exist yet.
   */
  static async getBrandSettings(): Promise<BrandSettings | null> {
    if (!isSupabaseConfigured()) {
      return null
    }
    try {
      const supabase = getSupabasePublic()
      const { data, error } = await supabase
        .from('brand_settings')
        .select(BRAND_SETTINGS_COLUMNS)
        .eq('singleton_key', 'default')
        .maybeSingle()

      if (error) {
        if (error.code !== '42P01' && error.code !== 'PGRST205') {
          console.error('[Supabase] Error fetching brand_settings:', error.code, error.message)
        }
        return null
      }
      if (!data) return null

      return {
        id: String(data.id),
        singleton_key: data.singleton_key || 'default',
        brand_name: data.brand_name || 'LagoRithreads',
        brand_logo_url: data.brand_logo_url || null,
        brand_description: data.brand_description || null,
        philosophy_image_url: data.philosophy_image_url || null,
        updated_at: data.updated_at || '',
      }
    } catch (err) {
      console.error('[Supabase] Unexpected error fetching brand_settings:', err)
      return null
    }
  }

  /**
   * Get legal policies from Supabase.
   * Supports both a single combined row (with refund_policy, shipping_policy,
   * privacy_policy, terms_of_service columns) and multiple individual policy rows.
   */
  static async getPolicies(): Promise<CMSPolicy | null> {
    if (!isSupabaseConfigured()) {
      return null
    }
    try {
      const supabase = getSupabaseReader()
      const { data: rows, error } = await supabase
        .from('policies')
        .select('*')
        .limit(20)

      if (error) {
        if (error.code !== '42P01' && error.code !== 'PGRST205') {
          console.error('[Supabase] Error fetching policies:', error.code, error.message)
        }
        return null
      }

      if (!rows || rows.length === 0) {
        return null
      }

      // Prefer a combined row (`slug = 'policies'` or `id = 'policies'` or row having policy columns)
      const combinedRow =
        rows.find((r: any) => r.slug === 'policies' || r.id === 'policies') ||
        rows.find(
          (r: any) =>
            r.refund_policy ||
            r.shipping_policy ||
            r.privacy_policy ||
            r.terms_of_service ||
            r.refundPolicy ||
            r.shippingPolicy ||
            r.privacyPolicy ||
            r.termsOfService
        ) ||
        rows[0]

      let refundPolicy = normalizePolicyField(combinedRow.refund_policy ?? combinedRow.refundPolicy)
      let shippingPolicy = normalizePolicyField(combinedRow.shipping_policy ?? combinedRow.shippingPolicy)
      let privacyPolicy = normalizePolicyField(combinedRow.privacy_policy ?? combinedRow.privacyPolicy)
      let termsOfService = normalizePolicyField(combinedRow.terms_of_service ?? combinedRow.termsOfService)

      // Also support individual policy rows (e.g., slug/type/title matching refund/shipping/privacy/terms + content)
      for (const row of rows) {
        const key = String(row.slug || row.type || row.policy_type || row.title || row.id || '').toLowerCase()
        const body = normalizePolicyField(row.content ?? row.body ?? row.text ?? row.description)
        if (!body) continue

        if (!refundPolicy && key.includes('refund')) refundPolicy = body
        if (!shippingPolicy && key.includes('shipping')) shippingPolicy = body
        if (!privacyPolicy && key.includes('privacy')) privacyPolicy = body
        if (!termsOfService && (key.includes('terms') || key.includes('tos'))) termsOfService = body
      }

      return {
        _id: String(combinedRow.id || 'policies'),
        _type: 'policy',
        title: combinedRow.title || 'Policies',
        slug: { current: combinedRow.slug || 'policies' },
        refundPolicy,
        shippingPolicy,
        privacyPolicy,
        termsOfService,
        createdAt: combinedRow.created_at,
        updatedAt: combinedRow.updated_at,
      }
    } catch (err) {
      console.error('[Supabase] Unexpected error fetching policies:', err)
      return null
    }
  }
}

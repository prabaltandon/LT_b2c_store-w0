/**
 * Hero Carousel Service (Supabase)
 * Fetches active hero slides from `public.hero_sections` ordered by `sort_order`.
 */

import { getSupabasePublic, isSupabaseConfigured } from '@/lib/supabase/client'
import type { HeroSlide } from '../types'

const HERO_SLIDE_COLUMNS =
  'id, title, slug, description, image_url, fallback_image, cta_text, cta_link, sort_order'

export class HeroService {
  /**
   * Fetch all active hero carousel slides ordered by `sort_order` ascending.
   */
  static async getActiveSlides(): Promise<HeroSlide[]> {
    if (!isSupabaseConfigured()) {
      return []
    }

    try {
      const supabase = getSupabasePublic()
      const { data, error } = await supabase
        .from('hero_sections')
        .select(HERO_SLIDE_COLUMNS)
        .eq('is_active', true)
        .order('sort_order', { ascending: true })

      if (error) {
        if (error.code !== '42P01' && error.code !== 'PGRST205') {
          console.error('[Supabase] Error fetching hero_sections:', error.code, error.message)
        }
        return []
      }

      return (data || []) as HeroSlide[]
    } catch (error) {
      console.error('[Supabase] Unexpected error fetching hero_sections:', error)
      return []
    }
  }
}

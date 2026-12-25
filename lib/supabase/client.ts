import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let supabaseAdminInstance: SupabaseClient | null = null
let supabasePublicInstance: SupabaseClient | null = null

function getSupabaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
  if (!url) {
    throw new Error(
      'Missing Supabase URL. Set NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL) in environment variables.'
    )
  }
  return url
}

/**
 * Server-side Supabase admin client using the Service Role Key.
 * Bypasses RLS for server API routes and services after Clerk auth checks.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (!supabaseAdminInstance) {
    const url = getSupabaseUrl()
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!serviceKey) {
      throw new Error(
        'Missing SUPABASE_SERVICE_ROLE_KEY environment variable for server-side database operations.'
      )
    }

    supabaseAdminInstance = createClient(url, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  }
  return supabaseAdminInstance
}

/**
 * Read-only public Supabase client using the anon key (falls back to service role on server).
 */
export function getSupabasePublic(): SupabaseClient {
  if (!supabasePublicInstance) {
    const url = getSupabaseUrl()
    const key =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!key) {
      throw new Error(
        'Missing Supabase key. Set NEXT_PUBLIC_SUPABASE_ANON_KEY or SUPABASE_SERVICE_ROLE_KEY.'
      )
    }

    supabasePublicInstance = createClient(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  }
  return supabasePublicInstance
}

/**
 * Read-only Supabase client helper for catalog/settings queries.
 * Prefers service-role on the server when configured so RLS/grant differences never block public reads.
 */
export function getSupabaseReader(): SupabaseClient {
  if (typeof window === 'undefined' && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return getSupabaseAdmin()
  }
  return getSupabasePublic()
}

/**
 * Helper indicating whether Supabase is configured in the current environment.
 */
export function isSupabaseConfigured(): boolean {
  return Boolean(
    (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL) &&
      (process.env.SUPABASE_SERVICE_ROLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
        process.env.SUPABASE_ANON_KEY)
  )
}

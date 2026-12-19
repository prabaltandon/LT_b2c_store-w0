/**
 * Shared Supabase/PostgREST error formatting, schema compatibility,
 * filter sanitization, and user ID resolution helpers.
 */

import { getSupabaseAdmin } from '@/lib/supabase/client'

export function formatSupabaseError(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }
  if (error && typeof error === 'object') {
    const err = error as { code?: string; message?: string; details?: string; hint?: string }
    const parts = [err.code, err.message, err.details, err.hint].filter(Boolean)
    if (parts.length > 0) return parts.join(' - ')
    try {
      return JSON.stringify(error)
    } catch {
      return String(error)
    }
  }
  return String(error)
}

export function isMissingColumnError(err: any, columnName: string): boolean {
  if (!err) return false
  const msg = String(err.message || '')
  return (err.code === '42703' || err.code === 'PGRST204') && msg.includes(columnName)
}

export function extractMissingColumn(err: any): string | null {
  if (!err || (err.code !== '42703' && err.code !== 'PGRST204')) return null
  const msg = String(err.message || '')
  const pgrstMatch = msg.match(/Could not find the '([^']+)' column/i)
  if (pgrstMatch?.[1]) return pgrstMatch[1]
  const pgMatch = msg.match(
    /column (?:\w+\.)?"?([a-zA-Z0-9_]+)"?(?: of relation "[^"]+")? does not exist/i
  )
  return pgMatch?.[1] || null
}

export function isInvalidSyntaxError(err: any): boolean {
  return err?.code === '22P02'
}

export function sanitizePostgrestFilterValue(value: string): string {
  return value.replace(/[(),.%*\\]/g, '').trim()
}

export function looksLikeUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
}

export async function resolveUserIdFromClerkId(clerkId?: string): Promise<string | null> {
  if (!clerkId) return null
  const supabase = getSupabaseAdmin()
  const { data } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_id', clerkId)
    .maybeSingle()
  return data?.id || null
}

export async function resolveClerkIdFromUserId(userId?: string): Promise<string | null> {
  if (!userId) return null
  const supabase = getSupabaseAdmin()
  const { data } = await supabase
    .from('users')
    .select('clerk_id')
    .eq('id', userId)
    .maybeSingle()
  return data?.clerk_id || null
}

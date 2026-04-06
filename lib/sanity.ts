/**
 * DEPRECATED: Sanity Compatibility Layer
 * These functions are maintained for backward compatibility.
 * New code should import from @/lib/cms instead.
 *
 * This file acts as a bridge to the new CMS abstraction layer
 * to avoid breaking existing code while the migration happens.
 */

import { cmsReadClient, getCmsWriteClient } from './cms/config/client'

/**
 * @deprecated Use cms.products, cms.orders, cms.users from @/lib/cms instead
 */
export const sanityClient = cmsReadClient

/**
 * @deprecated Use getCmsWriteClient from @/lib/cms/config/client instead
 */
export function getSanityWriteClient() {
  return getCmsWriteClient()
}

/**
 * @deprecated Use cmsFetch from @/lib/cms/config/client instead
 */
export async function sanityFetch<T>({
  query,
  params = {},
  tags = [],
}: {
  query: string
  params?: Record<string, any>
  tags?: string[]
}): Promise<T> {
  try {
    const data = await sanityClient.fetch<T>(query, params, {
      cache: 'force-cache',
      next: { tags },
    })
    return data
  } catch (error) {
    console.error('[Sanity] Fetch error:', error)
    throw error
  }
}

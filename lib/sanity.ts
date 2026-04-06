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

export const sanityClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
  token: readToken,
})

// Write client for server-side operations (creating/updating documents)
// Lazily created only when needed to avoid build-time errors
let sanityWriteClientInstance: ReturnType<typeof createClient> | null = null

export function getSanityWriteClient() {
  if (!sanityWriteClientInstance) {
    const { writeToken } = require("../sanity/env")
    
    if (!writeToken) {
      throw new Error("SANITY_API_WRITE_TOKEN environment variable is required for write operations")
    }
    
    sanityWriteClientInstance = createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: false,
      token: writeToken,
    })
  }
  return sanityWriteClientInstance
}

// Helper function to fetch data from Sanity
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
      cache: "force-cache",
      next: { tags },
    })
    return data
  } catch (error) {
    console.error("Sanity fetch error:", error)
    throw error
  }
}

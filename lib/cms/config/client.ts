/**
 * CMS Client Configuration
 * Centralized Sanity client setup for read and write operations
 * This is the only place where Sanity clients are instantiated
 */

import { createClient } from 'next-sanity'
import { projectId, dataset, apiVersion, readToken } from '../../../sanity/env'

if (!projectId || !dataset) {
  throw new Error('Missing required CMS environment variables: projectId and dataset')
}

// Read client for public data fetching
export const cmsReadClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
  token: readToken,
})

// Write client for server-side operations (creating/updating documents)
let cmsWriteClientInstance: ReturnType<typeof createClient> | null = null

export function getCmsWriteClient() {
  if (!cmsWriteClientInstance) {
    const { writeToken } = require('../../../sanity/env')

    if (!writeToken) {
      throw new Error('CMS_WRITE_TOKEN environment variable is required for write operations')
    }

    cmsWriteClientInstance = createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: false,
      token: writeToken,
    })
  }
  return cmsWriteClientInstance
}

/**
 * Base CMS fetch function with caching support
 */
export async function cmsFetch<T>({
  query,
  params = {},
  tags = [],
}: {
  query: string
  params?: Record<string, any>
  tags?: string[]
}): Promise<T> {
  try {
    const data = await cmsReadClient.fetch<T>(query, params, {
      cache: 'force-cache',
      next: { tags },
    })
    return data
  } catch (error) {
    console.error('[CMS] Fetch error:', error)
    throw error
  }
}

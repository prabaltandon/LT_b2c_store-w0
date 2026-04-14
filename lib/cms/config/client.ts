/**
 * CMS Client Configuration
 * Centralized Sanity client setup for read and write operations
 * Uses environment variables from remote Sanity repository
 * This is the only place where Sanity clients are instantiated
 */

import { createClient } from 'next-sanity'

// Get environment variables
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2024-01-01'
const readToken = process.env.SANITY_API_READ_TOKEN
const writeToken = process.env.SANITY_API_WRITE_TOKEN

if (!projectId || !dataset) {
  throw new Error(
    'Missing required CMS environment variables: NEXT_PUBLIC_SANITY_PROJECT_ID and NEXT_PUBLIC_SANITY_DATASET'
  )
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
    if (!writeToken) {
      throw new Error('SANITY_API_WRITE_TOKEN environment variable is required for write operations')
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
    console.log('[CMS] [FETCH] Executing query with params:', { params, tags })
    console.log('[CMS] [FETCH] Query:', query.substring(0, 100) + '...')
    
    const data = await cmsReadClient.fetch<T>(query, params, {
      cache: 'force-cache',
      next: { tags },
    })
    
    console.log('[CMS] [FETCH] Query result:', {
      resultType: typeof data,
      isArray: Array.isArray(data),
      resultLength: Array.isArray(data) ? data.length : 'N/A',
      dataReceived: !!data,
    })
    
    return data
  } catch (error) {
    console.error('[CMS] [FETCH] Fetch error:', error)
    throw error
  }
}

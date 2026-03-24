import { createClient } from "next-sanity"
import { projectId, dataset, apiVersion, readToken } from "../sanity/env"

if (!projectId || !dataset) {
  throw new Error("Missing required Sanity environment variables: projectId and dataset")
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

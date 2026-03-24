import { createClient } from "next-sanity"
import { projectId, dataset, apiVersion, readToken, writeToken } from "../sanity/env"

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
export const sanityWriteClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  token: writeToken,
})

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

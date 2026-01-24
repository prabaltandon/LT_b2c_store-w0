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

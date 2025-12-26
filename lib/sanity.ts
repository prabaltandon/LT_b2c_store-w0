import { createClient } from "next-sanity"

const projectId = process.env.LT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.LT_PUBLIC_SANITY_DATASET
const apiVersion = "2024-01-01"
const token = process.env.SANITY_API_READ_TOKEN

if (!projectId || !dataset) {
  throw new Error(
    "Missing required Sanity environment variables: LT_PUBLIC_SANITY_PROJECT_ID and LT_PUBLIC_SANITY_DATASET",
  )
}

export const sanityClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
  token,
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

import { createClient } from "next-sanity"

import { apiVersion, dataset, projectId, readToken } from "../env"

if (typeof window === "undefined") {
  console.log("[v0] Creating Sanity client with:")
  console.log("[v0] Project ID:", projectId)
  console.log("[v0] Dataset:", dataset)
  console.log("[v0] API Version:", apiVersion)
  console.log("[v0] Token present:", readToken ? "YES" : "NO")
  console.log("[v0] Token length:", readToken?.length || 0)
}

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
  ...(readToken ? { token: readToken } : {}),
})

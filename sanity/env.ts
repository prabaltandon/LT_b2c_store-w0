export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-12-26"

export const dataset = assertValue(
  process.env.NEXT_PUBLIC_SANITY_DATASET,
  "Missing environment variable: NEXT_PUBLIC_SANITY_DATASET",
)

export const projectId = assertValue(
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  "Missing environment variable: NEXT_PUBLIC_SANITY_PROJECT_ID",
)

export const readToken = process.env.SANITY_API_READ_TOKEN || process.env.SANITY_API_WRITE_TOKEN || ""

if (typeof window === "undefined") {
  console.log("[v0] Environment Configuration Check:")
  console.log("[v0] SANITY_API_READ_TOKEN:", process.env.SANITY_API_READ_TOKEN ? "SET" : "NOT SET")
  console.log("[v0] SANITY_API_WRITE_TOKEN:", process.env.SANITY_API_WRITE_TOKEN ? "SET" : "NOT SET")
  console.log(
    "[v0] Final readToken value:",
    readToken ? `SET (length: ${readToken.length})` : "EMPTY - This is the problem!",
  )
  console.log("[v0] projectId:", projectId)
  console.log("[v0] dataset:", dataset)
}

function assertValue<T>(v: T | undefined, errorMessage: string): T {
  if (v === undefined) {
    throw new Error(errorMessage)
  }

  return v
}

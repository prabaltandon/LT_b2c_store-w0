import { getEnvironment } from "../lib/environment"

export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-12-26"

// Dataset is determined by environment if not explicitly set
export const dataset =
  process.env.NEXT_PUBLIC_SANITY_DATASET || process.env.LT_PUBLIC_SANITY_DATASET || getEnvironment()

export const projectId = assertValue(
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || process.env.LT_PUBLIC_SANITY_PROJECT_ID,
  "Missing environment variable: NEXT_PUBLIC_SANITY_PROJECT_ID or LT_PUBLIC_SANITY_PROJECT_ID",
)

export const readToken = process.env.SANITY_API_READ_TOKEN || process.env.SANITY_API_WRITE_TOKEN

export const writeToken = assertValue(
  process.env.SANITY_API_WRITE_TOKEN,
  "Missing environment variable: SANITY_API_WRITE_TOKEN (required for creating/updating orders)",
)

function assertValue<T>(v: T | undefined, errorMessage: string): T {
  if (v === undefined) {
    throw new Error(errorMessage)
  }

  return v
}

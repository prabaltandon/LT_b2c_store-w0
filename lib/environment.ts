/**
 * Environment detection utilities for dataset selection
 * Production: lagorithreads.co.in -> 'production' dataset
 * Development: dev.lagorithreads.co.in, localhost -> 'development' dataset
 */

export function getEnvironment(): "production" | "development" {
  // Check if running on server
  if (typeof window === "undefined") {
    // Server-side: use environment variable or default to development
    const nodeEnv = process.env.NODE_ENV
    const vercelEnv = process.env.VERCEL_ENV

    // Production deployment
    if (vercelEnv === "production" || nodeEnv === "production") {
      // Double check we're not on dev subdomain
      const host = process.env.VERCEL_URL || process.env.NEXT_PUBLIC_VERCEL_URL || ""
      if (host.includes("dev.lagorithreads")) {
        return "development"
      }
      return "production"
    }

    return "development"
  }

  // Client-side: check hostname
  const hostname = window.location.hostname

  if (hostname === "lagorithreads.co.in" || hostname === "www.lagorithreads.co.in") {
    return "production"
  }

  // dev.lagorithreads.co.in, localhost, or any other domain
  return "development"
}

export function getSanityDataset(): string {
  // First check if explicitly set via environment variable
  const explicitDataset = process.env.LT_PUBLIC_SANITY_DATASET || process.env.NEXT_PUBLIC_SANITY_DATASET

  if (explicitDataset) {
    return explicitDataset
  }

  // Otherwise, determine based on environment
  return getEnvironment()
}

export function isProduction(): boolean {
  return getEnvironment() === "production"
}

export function isDevelopment(): boolean {
  return getEnvironment() === "development"
}

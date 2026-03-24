// Re-export sanityClient as client for compatibility with API routes
export { sanityClient as client } from './sanity'
export { sanityFetch } from './sanity'

// Export the function to get the write client for server-side operations
export { getSanityWriteClient } from './sanity'

// For convenience, provide a named export as well
export function getWriteClient() {
  const { getSanityWriteClient } = require('./sanity')
  return getSanityWriteClient()
}

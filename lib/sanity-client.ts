// Re-export sanityClient as client for compatibility with API routes
export { sanityClient as client } from './sanity'
export { sanityFetch } from './sanity'

// Import the write client for server-side operations that need write permissions
export { sanityWriteClient } from './sanity'

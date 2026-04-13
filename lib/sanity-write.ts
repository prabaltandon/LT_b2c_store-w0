/**
 * DEPRECATED: Sanity Write Operations Compatibility Layer
 * These functions are maintained for backward compatibility.
 * New code should import from @/lib/cms instead.
 *
 * This file re-exports the CMS service write functions using their original names
 * to avoid breaking existing code while the migration happens.
 */

import { cms } from './cms'

/**
 * @deprecated Use cms.users.createOrUpdate() from @/lib/cms instead
 */
export const sanityWriteClient = {
  fetch: async (query: string, params?: any) => {
    // Direct fallback for any direct client.fetch() calls
    console.warn('[DEPRECATED] Direct sanityWriteClient.fetch() usage. Use cms services instead.')
    return null
  },
  create: async (doc: any) => {
    console.warn('[DEPRECATED] Direct sanityWriteClient.create() usage. Use cms services instead.')
    return null
  },
  patch: (id: string) => ({
    set: (data: any) => ({
      commit: async () => {
        console.warn('[DEPRECATED] Direct sanityWriteClient patch usage. Use cms services instead.')
        return null
      },
    }),
  }),
  delete: async (id: string) => {
    console.warn('[DEPRECATED] Direct sanityWriteClient.delete() usage. Use cms services instead.')
    return null
  },
}

/**
 * @deprecated Use cms.users.createOrUpdate() from @/lib/cms instead
 */
export async function createOrUpdateUser(userData: {
  clerkId: string
  email: string
  firstName?: string
  lastName?: string
  fullName?: string
  imageUrl?: string
  phone?: string
}) {
  console.log('[SANITY-WRITE] createOrUpdateUser called with:', userData.clerkId)
  try {
    const result = await cms.users.createOrUpdate(userData)
    console.log('[SANITY-WRITE] createOrUpdateUser succeeded:', result._id)
    return result
  } catch (error) {
    console.error('[SANITY-WRITE] createOrUpdateUser failed:', error)
    throw error
  }
}

/**
 * @deprecated Use cms.users.getByClerkId() from @/lib/cms instead
 */
export async function getUserByClerkId(clerkId: string) {
  return cms.users.getByClerkId(clerkId)
}

/**
 * @deprecated Use cms.users.delete() from @/lib/cms instead
 */
export async function deleteUser(clerkId: string) {
  console.log('[SANITY-WRITE] deleteUser called with:', clerkId)
  try {
    const result = await cms.users.delete(clerkId)
    console.log('[SANITY-WRITE] deleteUser succeeded')
    return result
  } catch (error) {
    console.error('[SANITY-WRITE] deleteUser failed:', error)
    throw error
  }
}

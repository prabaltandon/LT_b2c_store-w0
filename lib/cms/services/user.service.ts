/**
 * User Service
 * Handles all user-related CMS operations
 * Manages user profiles, addresses, wishlist, and cart
 */

import { cmsFetch, getCmsWriteClient } from '../config/client'
import type { CMSUser, CMSUserAddress } from '../types'
import { GET_USER_BY_CLERK_ID, GET_USER_BY_EMAIL } from '../queries/groq'
import { createDeduplicator } from '@/lib/deduplicator'

/**
 * Shared deduplicator instance for user create/update operations
 * Prevents concurrent createOrUpdate requests for the same user
 */
const userCreateUpdateDedup = createDeduplicator<CMSUser>('userCreateUpdate')

export class UserService {
  /**
   * Get user by Clerk ID
   */
  static async getByClerkId(clerkId: string, tags?: string[]): Promise<CMSUser | null> {
    const user = await cmsFetch<CMSUser>({
      query: GET_USER_BY_CLERK_ID,
      params: { clerkId },
      tags: tags || ['users', `user-${clerkId}`],
    })
    
    return user || null
  }

  /**
   * Get user by email
   */
  static async getByEmail(email: string, tags?: string[]): Promise<CMSUser | null> {
    try {
      const user = await cmsFetch<CMSUser>({
        query: GET_USER_BY_EMAIL,
        params: { email },
        tags: tags || ['users', `user-${email}`],
        cache: 'no-store',
      })
      return user || null
    } catch (error) {
      console.error('[CMS] Error fetching user by email:', error)
      throw error
    }
  }

  /**
   * Create a new user
   */
  static async create(userData: Omit<CMSUser, '_id' | '_type' | 'createdAt' | 'updatedAt'>): Promise<CMSUser> {
    const client = getCmsWriteClient()
    const timestamp = new Date().toISOString()

    const newUser = {
      _type: 'user',
      ...userData,
      createdAt: timestamp,
      updatedAt: timestamp,
    }

    const result = await client.create(newUser)
    return result as CMSUser
  }

  /**
   * Create or update user (upsert operation)
   * Uses deterministic document ID based on clerkId to ensure only one document per user
   * Deduplicates concurrent requests to prevent race conditions via shared RequestDeduplicator
   * Tries to create first, then patches if document already exists
   */
  static async createOrUpdate(userData: {
    clerkId: string
    email: string
    firstName?: string
    lastName?: string
    fullName?: string
    imageUrl?: string
    phone?: string
  }): Promise<CMSUser> {
    const { clerkId } = userData

    // Use shared deduplicator to prevent concurrent create/update for same user
    return await userCreateUpdateDedup.deduplicate(clerkId, () =>
      this._performCreateOrUpdate(userData)
    )
  }

  /**
   * Performs the actual create or update operation
   * This is only called once per clerkId even if multiple concurrent requests arrive
   */
  private static async _performCreateOrUpdate(userData: {
    clerkId: string
    email: string
    firstName?: string
    lastName?: string
    fullName?: string
    imageUrl?: string
    phone?: string
  }): Promise<CMSUser> {
    const client = getCmsWriteClient()
    const timestamp = new Date().toISOString()
    
    // Use a deterministic document ID based on clerkId
    // This ensures only one document per clerk user
    const docId = `user-${userData.clerkId}`
    
    const updateData: Record<string, any> = {
      _type: 'user',
      clerkId: userData.clerkId,
      email: userData.email,
      firstName: userData.firstName,
      lastName: userData.lastName,
      fullName: userData.fullName,
      imageUrl: userData.imageUrl,
      phone: userData.phone,
      updatedAt: timestamp,
    }

    // Try to create new document first
    try {
      const newUser = await client.create({
        _id: docId,
        _type: 'user',
        clerkId: userData.clerkId,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        fullName: userData.fullName,
        imageUrl: userData.imageUrl,
        phone: userData.phone,
        createdAt: timestamp,
        updatedAt: timestamp,
      })
      return newUser as CMSUser
    } catch (createError: any) {
      // If document already exists, update it instead
      if (createError.statusCode === 409 || createError.message?.includes('already exists')) {
        const updatedUser = await client
          .patch(docId)
          .set(updateData)
          .commit()
        return updatedUser as CMSUser
      }
      // If it's a different error, throw it
      throw createError
    }
  }

  /**
   * Update user profile
   * Uses deterministic document ID to avoid race conditions
   */
  static async updateProfile(
    clerkId: string,
    profileData: Partial<Omit<CMSUser, '_id' | '_type' | 'clerkId'>>
  ): Promise<CMSUser> {
    const client = getCmsWriteClient()
    const docId = `user-${clerkId}`

    const updatedUser = await client
      .patch(docId)
      .set({
        ...profileData,
        updatedAt: new Date().toISOString(),
      })
      .commit()

    return updatedUser as CMSUser
  }

  /**
   * Add address to user
   * Uses deterministic document ID to avoid race conditions
   */
  static async addAddress(clerkId: string, address: CMSUserAddress): Promise<CMSUser> {
    const client = getCmsWriteClient()
    const docId = `user-${clerkId}`

    const updatedUser = await client
      .patch(docId)
      .setIfMissing({ addresses: [] })
      .append('addresses', [address])
      .set({ updatedAt: new Date().toISOString() })
      .commit()

    return updatedUser as CMSUser
  }

  /**
   * Update wishlist
   * Uses deterministic document ID to avoid race conditions
   */
  static async updateWishlist(clerkId: string, productIds: string[]): Promise<CMSUser> {
    const client = getCmsWriteClient()
    const docId = `user-${clerkId}`

    const updatedUser = await client
      .patch(docId)
      .set({
        wishlist: productIds,
        updatedAt: new Date().toISOString(),
      })
      .commit()

    return updatedUser as CMSUser
  }

  /**
   * Save cart to CMS
   * Uses deterministic document ID to avoid race conditions
   */
  static async saveCart(clerkId: string, cartItems: any[]): Promise<CMSUser> {
    const client = getCmsWriteClient()
    const docId = `user-${clerkId}`

    const updatedUser = await client
      .patch(docId)
      .set({
        savedCart: cartItems,
        updatedAt: new Date().toISOString(),
      })
      .commit()

    return updatedUser as CMSUser
  }

  /**
   * Get saved cart
   */
  static async getCart(clerkId: string): Promise<any[] | null> {
    const user = await this.getByClerkId(clerkId)
    return user?.savedCart || null
  }

  /**
   * Clear saved cart
   */
  static async clearCart(clerkId: string): Promise<CMSUser> {
    return await this.saveCart(clerkId, [])
  }

  /**
   * Add product to user's wishlist
   * Uses deterministic document ID to avoid race conditions
   */
  static async addToWishlist(clerkId: string, productId: string): Promise<CMSUser> {
    const client = getCmsWriteClient()
    const docId = `user-${clerkId}`

    // Get current wishlist to avoid duplicates
    const user = await client.getDocument<CMSUser>(docId)
    
    if (!user) {
      throw new Error(`User document not found for docId: ${docId}`)
    }

    const wishlist = Array.isArray(user.wishlist) ? user.wishlist : []
    
    // Check if product already in wishlist
    if (wishlist.includes(productId)) {
      return user
    }

    // Add product to wishlist
    const updatedWishlist = [...wishlist, productId]

    const updatedUser = await client
      .patch(docId)
      .set({
        wishlist: updatedWishlist,
        updatedAt: new Date().toISOString(),
      })
      .commit()

    return updatedUser as CMSUser
  }

  /**
   * Remove product from user's wishlist
   */
  static async removeFromWishlist(clerkId: string, productId: string): Promise<CMSUser> {
    try {
      const client = getCmsWriteClient()
      const docId = `user-${clerkId}`

      // Get current wishlist to filter out the product
      const user = await client.getDocument<CMSUser>(docId)
      
      if (!user) {
        throw new Error(`User document not found for docId: ${docId}`)
      }

      const wishlist = Array.isArray(user.wishlist) ? user.wishlist : []
      const filteredWishlist = wishlist.filter((id: string) => id !== productId)

      const updatedUser = await client
        .patch(docId)
        .set({
          wishlist: filteredWishlist,
          updatedAt: new Date().toISOString(),
        })
        .commit()

      console.log('[CMS] Product removed from wishlist for user:', docId)
      return updatedUser as unknown as CMSUser
    } catch (error) {
      console.error('[CMS] Error removing from wishlist:', error)
      throw error
    }
  }

  /**
   * Delete user by Clerk ID
   * Uses deterministic document ID to avoid race conditions
   */
  static async delete(clerkId: string): Promise<void> {
    const client = getCmsWriteClient()
    const docId = `user-${clerkId}`

    await client.delete(docId)
  }
}

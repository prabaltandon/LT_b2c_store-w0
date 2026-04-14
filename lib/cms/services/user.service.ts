/**
 * User Service
 * Handles all user-related CMS operations
 * Manages user profiles, addresses, wishlist, and cart
 */

import { cmsFetch, getCmsWriteClient } from '../config/client'
import type { CMSUser, CMSUserAddress } from '../types'
import { GET_USER_BY_CLERK_ID, GET_USER_BY_EMAIL } from '../queries/groq'

export class UserService {
  /**
   * Get user by Clerk ID
   */
  static async getByClerkId(clerkId: string, tags?: string[]): Promise<CMSUser | null> {
    try {
      const user = await cmsFetch<CMSUser>({
        query: GET_USER_BY_CLERK_ID,
        params: { clerkId },
        tags: tags || ['users', `user-${clerkId}`],
      })
      return user || null
    } catch (error) {
      console.error('[CMS] Error fetching user by clerk ID:', error)
      throw error
    }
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
    try {
      const client = getCmsWriteClient()
      const timestamp = new Date().toISOString()

      const newUser = {
        _type: 'user',
        ...userData,
        createdAt: timestamp,
        updatedAt: timestamp,
      }

      const result = await client.create(newUser)
      console.log('[CMS] User created successfully:', result._id)
      return result as CMSUser
    } catch (error) {
      console.error('[CMS] Error creating user:', error)
      throw error
    }
  }

  /**
   * Create or update user (upsert operation)
   * Uses Sanity's atomic createIfNotExists + patch pattern to prevent duplicates
   * Generates document ID from clerkId to ensure only one document per user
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
    try {
      console.log('[CMS] [UPSERT] Creating or updating user with clerkId:', userData.clerkId)
      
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

      // First try to create if not exists (atomic operation)
      console.log('[CMS] [UPSERT] Using createIfNotExists with docId:', docId)
      
      try {
        // This will fail if document already exists, which is fine
        const createdUser = await client
          .patch(docId)
          .setIfMissing({
            _type: 'user',
            clerkId: userData.clerkId,
            createdAt: timestamp,
          })
          .set(updateData)
          .commit()

        console.log('[CMS] [UPSERT] User created or updated successfully:', createdUser._id)
        return createdUser as CMSUser
      } catch (patchError: any) {
        // If patch fails, try direct create
        if (patchError.message?.includes('does not exist')) {
          console.log('[CMS] [UPSERT] Document does not exist, creating new one')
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
          console.log('[CMS] [UPSERT] User created successfully:', newUser._id)
          return newUser as CMSUser
        }
        throw patchError
      }
    } catch (error) {
      console.error('[CMS] [UPSERT] Error in createOrUpdate:', error)
      throw error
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
    try {
      const client = getCmsWriteClient()
      const docId = `user-${clerkId}`

      const updatedUser = await client
        .patch(docId)
        .set({
          ...profileData,
          updatedAt: new Date().toISOString(),
        })
        .commit()

      console.log('[CMS] User profile updated:', docId)
      return updatedUser as CMSUser
    } catch (error) {
      console.error('[CMS] Error updating user profile:', error)
      throw error
    }
  }

  /**
   * Add address to user
   * Uses deterministic document ID to avoid race conditions
   */
  static async addAddress(clerkId: string, address: CMSUserAddress): Promise<CMSUser> {
    try {
      const client = getCmsWriteClient()
      const docId = `user-${clerkId}`

      const updatedUser = await client
        .patch(docId)
        .setIfMissing({ addresses: [] })
        .append('addresses', [address])
        .set({ updatedAt: new Date().toISOString() })
        .commit()

      console.log('[CMS] Address added to user:', docId)
      return updatedUser as CMSUser
    } catch (error) {
      console.error('[CMS] Error adding address:', error)
      throw error
    }
  }

  /**
   * Update wishlist
   * Uses deterministic document ID to avoid race conditions
   */
  static async updateWishlist(clerkId: string, productIds: string[]): Promise<CMSUser> {
    try {
      const client = getCmsWriteClient()
      const docId = `user-${clerkId}`

      const updatedUser = await client
        .patch(docId)
        .set({
          wishlist: productIds,
          updatedAt: new Date().toISOString(),
        })
        .commit()

      console.log('[CMS] Wishlist updated for user:', docId)
      return updatedUser as CMSUser
    } catch (error) {
      console.error('[CMS] Error updating wishlist:', error)
      throw error
    }
  }

  /**
   * Save cart to CMS
   * Uses deterministic document ID to avoid race conditions
   */
  static async saveCart(clerkId: string, cartItems: any[]): Promise<CMSUser> {
    try {
      const client = getCmsWriteClient()
      const docId = `user-${clerkId}`

      const updatedUser = await client
        .patch(docId)
        .set({
          savedCart: cartItems,
          updatedAt: new Date().toISOString(),
        })
        .commit()

      console.log('[CMS] Cart saved for user:', docId)
      return updatedUser as CMSUser
    } catch (error) {
      console.error('[CMS] Error saving cart:', error)
      throw error
    }
  }

  /**
   * Get saved cart
   */
  static async getCart(clerkId: string): Promise<any[] | null> {
    try {
      const user = await this.getByClerkId(clerkId)
      return user?.savedCart || null
    } catch (error) {
      console.error('[CMS] Error getting cart:', error)
      throw error
    }
  }

  /**
   * Clear saved cart
   */
  static async clearCart(clerkId: string): Promise<CMSUser> {
    try {
      return await this.saveCart(clerkId, [])
    } catch (error) {
      console.error('[CMS] Error clearing cart:', error)
      throw error
    }
  }

  /**
   * Remove product from user's wishlist
   * Uses deterministic document ID to avoid race conditions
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
      return updatedUser as CMSUser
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
    try {
      const client = getCmsWriteClient()
      const docId = `user-${clerkId}`

      await client.delete(docId)
      console.log('[CMS] User deleted successfully:', docId)
    } catch (error) {
      console.error('[CMS] Error deleting user:', error)
      throw error
    }
  }
}

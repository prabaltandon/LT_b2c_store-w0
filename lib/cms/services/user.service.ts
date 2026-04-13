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
   * If user with given clerkId exists, update them; otherwise create new user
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
      console.log('[CMS] Creating or updating user:', userData.clerkId)
      
      // Try to find existing user by clerkId
      const existingUser = await this.getByClerkId(userData.clerkId)

      if (existingUser) {
        // User exists, update their profile
        console.log('[CMS] User exists, updating profile:', existingUser._id)
        return await this.updateProfile(userData.clerkId, {
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          fullName: userData.fullName,
          imageUrl: userData.imageUrl,
          phone: userData.phone,
        })
      } else {
        // User doesn't exist, create new user
        console.log('[CMS] User does not exist, creating new user:', userData.clerkId)
        return await this.create({
          clerkId: userData.clerkId,
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          fullName: userData.fullName,
          imageUrl: userData.imageUrl,
          phone: userData.phone,
        })
      }
    } catch (error) {
      console.error('[CMS] Error in createOrUpdate:', error)
      throw error
    }
  }

  /**
   * Update user profile
   */
  static async updateProfile(
    clerkId: string,
    profileData: Partial<Omit<CMSUser, '_id' | '_type' | 'clerkId'>>
  ): Promise<CMSUser> {
    try {
      const client = getCmsWriteClient()
      const user = await this.getByClerkId(clerkId)

      if (!user) {
        throw new Error(`User with clerkId ${clerkId} not found`)
      }

      const updatedUser = await client
        .patch(user._id)
        .set({
          ...profileData,
          updatedAt: new Date().toISOString(),
        })
        .commit()

      console.log('[CMS] User profile updated:', user._id)
      return updatedUser as CMSUser
    } catch (error) {
      console.error('[CMS] Error updating user profile:', error)
      throw error
    }
  }

  /**
   * Add address to user
   */
  static async addAddress(clerkId: string, address: CMSUserAddress): Promise<CMSUser> {
    try {
      const client = getCmsWriteClient()
      const user = await this.getByClerkId(clerkId)

      if (!user) {
        throw new Error(`User with clerkId ${clerkId} not found`)
      }

      const addresses = user.addresses || []
      const updatedUser = await client
        .patch(user._id)
        .set({
          addresses: [...addresses, address],
          updatedAt: new Date().toISOString(),
        })
        .commit()

      console.log('[CMS] Address added to user:', user._id)
      return updatedUser as CMSUser
    } catch (error) {
      console.error('[CMS] Error adding address:', error)
      throw error
    }
  }

  /**
   * Update wishlist
   */
  static async updateWishlist(clerkId: string, productIds: string[]): Promise<CMSUser> {
    try {
      const client = getCmsWriteClient()
      const user = await this.getByClerkId(clerkId)

      if (!user) {
        throw new Error(`User with clerkId ${clerkId} not found`)
      }

      const updatedUser = await client
        .patch(user._id)
        .set({
          wishlist: productIds,
          updatedAt: new Date().toISOString(),
        })
        .commit()

      console.log('[CMS] Wishlist updated for user:', user._id)
      return updatedUser as CMSUser
    } catch (error) {
      console.error('[CMS] Error updating wishlist:', error)
      throw error
    }
  }

  /**
   * Add product to wishlist
   */
  static async addToWishlist(clerkId: string, productId: string): Promise<CMSUser> {
    try {
      const user = await this.getByClerkId(clerkId)
      if (!user) {
        throw new Error(`User with clerkId ${clerkId} not found`)
      }

      const wishlist = user.wishlist || []
      if (!wishlist.includes(productId)) {
        wishlist.push(productId)
        return await this.updateWishlist(clerkId, wishlist)
      }

      return user
    } catch (error) {
      console.error('[CMS] Error adding to wishlist:', error)
      throw error
    }
  }

  /**
   * Remove product from wishlist
   */
  static async removeFromWishlist(clerkId: string, productId: string): Promise<CMSUser> {
    try {
      const user = await this.getByClerkId(clerkId)
      if (!user) {
        throw new Error(`User with clerkId ${clerkId} not found`)
      }

      const wishlist = user.wishlist || []
      const updatedWishlist = wishlist.filter((id) => id !== productId)
      return await this.updateWishlist(clerkId, updatedWishlist)
    } catch (error) {
      console.error('[CMS] Error removing from wishlist:', error)
      throw error
    }
  }

  /**
   * Save cart to CMS
   */
  static async saveCart(clerkId: string, cartItems: any[]): Promise<CMSUser> {
    try {
      const client = getCmsWriteClient()
      const user = await this.getByClerkId(clerkId)

      if (!user) {
        throw new Error(`User with clerkId ${clerkId} not found`)
      }

      const updatedUser = await client
        .patch(user._id)
        .set({
          savedCart: cartItems,
          updatedAt: new Date().toISOString(),
        })
        .commit()

      console.log('[CMS] Cart saved for user:', user._id)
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
   * Delete user by Clerk ID
   */
  static async delete(clerkId: string): Promise<void> {
    try {
      const client = getCmsWriteClient()
      const user = await this.getByClerkId(clerkId)

      if (!user) {
        console.warn('[CMS] User not found for deletion:', clerkId)
        return
      }

      await client.delete(user._id)
      console.log('[CMS] User deleted successfully:', user._id)
    } catch (error) {
      console.error('[CMS] Error deleting user:', error)
      throw error
    }
  }
}

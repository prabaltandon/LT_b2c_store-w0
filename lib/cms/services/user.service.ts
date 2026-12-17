/**
 * User Service (Supabase)
 * Handles user profile, addresses, wishlist, and saved cart persistence in PostgreSQL.
 * Authentication/credentialing remains in Clerk (keyed by clerkId).
 * Supports child tables keyed by either `clerk_id` or `user_id` (FK to `users.id`).
 */

import { getSupabaseAdmin } from '@/lib/supabase/client'
import { mapUserRow } from '@/lib/supabase/mappers'
import { createDeduplicator } from '@/lib/deduplicator'
import type { CMSUser, CMSUserAddress } from '../types'

const userCreateUpdateDedup = createDeduplicator<CMSUser>('userCreateUpdate')

type OwnerColumn = 'clerk_id' | 'user_id'
let cachedAddressOwnerCol: OwnerColumn | null = null
let cachedWishlistOwnerCol: OwnerColumn | null = null

function isMissingColumnError(err: any, columnName: string): boolean {
  if (!err) return false
  const msg = String(err.message || '')
  return (
    (err.code === '42703' || err.code === 'PGRST204') &&
    msg.includes(columnName)
  )
}

async function selectRowsForUser(
  table: 'user_addresses' | 'user_wishlist',
  selectCols: string,
  userRow: { id: string; clerk_id: string },
  cachedCol: OwnerColumn | null,
  setCachedCol: (col: OwnerColumn) => void
): Promise<any[]> {
  const supabase = getSupabaseAdmin()
  const primaryCol: OwnerColumn = cachedCol || 'clerk_id'
  const primaryVal = primaryCol === 'clerk_id' ? userRow.clerk_id : userRow.id

  const first = await supabase
    .from(table)
    .select(selectCols)
    .eq(primaryCol, primaryVal)
    .order('created_at', { ascending: true })

  if (!first.error) {
    setCachedCol(primaryCol)
    return first.data || []
  }

  if (isMissingColumnError(first.error, primaryCol)) {
    const fallbackCol: OwnerColumn = primaryCol === 'clerk_id' ? 'user_id' : 'clerk_id'
    const fallbackVal = fallbackCol === 'clerk_id' ? userRow.clerk_id : userRow.id

    const second = await supabase
      .from(table)
      .select(selectCols)
      .eq(fallbackCol, fallbackVal)
      .order('created_at', { ascending: true })

    if (!second.error) {
      setCachedCol(fallbackCol)
      return second.data || []
    }

    // Fallback without order('created_at') in case created_at doesn't exist
    if (isMissingColumnError(second.error, 'created_at')) {
      const third = await supabase
        .from(table)
        .select(selectCols)
        .eq(fallbackCol, fallbackVal)
      if (!third.error) {
        setCachedCol(fallbackCol)
        return third.data || []
      }
      throw third.error
    }

    throw second.error
  }

  if (isMissingColumnError(first.error, 'created_at')) {
    const retryNoOrder = await supabase
      .from(table)
      .select(selectCols)
      .eq(primaryCol, primaryVal)
    if (!retryNoOrder.error) {
      setCachedCol(primaryCol)
      return retryNoOrder.data || []
    }
    throw retryNoOrder.error
  }

  throw first.error
}

export class UserService {
  private static async getUserRowByClerkId(clerkId: string): Promise<any | null> {
    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('clerk_id', clerkId)
      .maybeSingle()

    if (error) throw error
    return data
  }

  /**
   * Hydrate full CMSUser object (user + addresses + wishlist) from a user row
   */
  private static async hydrateUser(userRow: any): Promise<CMSUser> {
    const [addressesData, wishlistData] = await Promise.all([
      selectRowsForUser(
        'user_addresses',
        '*',
        userRow,
        cachedAddressOwnerCol,
        (col) => {
          cachedAddressOwnerCol = col
        }
      ),
      selectRowsForUser(
        'user_wishlist',
        'product_id',
        userRow,
        cachedWishlistOwnerCol,
        (col) => {
          cachedWishlistOwnerCol = col
        }
      ),
    ])

    const wishlistIds = wishlistData.map((row: any) => row.product_id)
    return mapUserRow(userRow, addressesData, wishlistIds)
  }

  /**
   * Get user by Clerk ID
   */
  static async getByClerkId(clerkId: string): Promise<CMSUser | null> {
    try {
      const data = await this.getUserRowByClerkId(clerkId)
      return data ? await this.hydrateUser(data) : null
    } catch (error) {
      console.error('[Supabase] Error fetching user by clerk ID:', error)
      throw error
    }
  }

  /**
   * Get user by email
   */
  static async getByEmail(email: string): Promise<CMSUser | null> {
    try {
      const supabase = getSupabaseAdmin()
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .maybeSingle()

      if (error) throw error
      return data ? await this.hydrateUser(data) : null
    } catch (error) {
      console.error('[Supabase] Error fetching user by email:', error)
      throw error
    }
  }

  /**
   * Create a new user
   */
  static async create(
    userData: Omit<CMSUser, '_id' | '_type' | 'createdAt' | 'updatedAt'>
  ): Promise<CMSUser> {
    return this.createOrUpdate({
      clerkId: userData.clerkId,
      email: userData.email,
      firstName: userData.firstName,
      lastName: userData.lastName,
      fullName: userData.fullName,
      imageUrl: userData.imageUrl,
      phone: userData.phone,
    })
  }

  /**
   * Upsert user keyed by Clerk ID (deduplicated for concurrent requests)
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
    return userCreateUpdateDedup.deduplicate(userData.clerkId, () =>
      this._performCreateOrUpdate(userData)
    )
  }

  private static async _performCreateOrUpdate(userData: {
    clerkId: string
    email: string
    firstName?: string
    lastName?: string
    fullName?: string
    imageUrl?: string
    phone?: string
  }): Promise<CMSUser> {
    try {
      const supabase = getSupabaseAdmin()
      const now = new Date().toISOString()

      const { data: existing, error: existingErr } = await supabase
        .from('users')
        .select('*')
        .eq('clerk_id', userData.clerkId)
        .maybeSingle()

      if (existingErr) {
        throw new Error(
          `Supabase users lookup failed (${existingErr.code || 'unknown'}): ${existingErr.message}`
        )
      }

      if (!existing) {
        const basePayload: Record<string, unknown> = {
          clerk_id: userData.clerkId,
          email: userData.email,
          first_name: userData.firstName || null,
          last_name: userData.lastName || null,
          full_name: userData.fullName || null,
          image_url: userData.imageUrl || null,
          phone: userData.phone || null,
          saved_cart: [],
          created_at: now,
          updated_at: now,
        }

        let { data: inserted, error: insertErr } = await supabase
          .from('users')
          .insert(basePayload)
          .select('*')
          .single()

        if (insertErr?.code === '23502' && insertErr.message?.includes('"id"')) {
          const retryWithId = await supabase
            .from('users')
            .insert({ id: `user-${userData.clerkId}`, ...basePayload })
            .select('*')
            .single()
          inserted = retryWithId.data
          insertErr = retryWithId.error
        }

        if (insertErr) {
          throw new Error(
            `Supabase users insert failed (${insertErr.code || 'unknown'}): ${insertErr.message}`
          )
        }
        return await this.hydrateUser(inserted)
      }

      const { data: updated, error: updateErr } = await supabase
        .from('users')
        .update({
          email: userData.email,
          first_name: userData.firstName ?? existing.first_name,
          last_name: userData.lastName ?? existing.last_name,
          full_name: userData.fullName ?? existing.full_name,
          image_url: userData.imageUrl ?? existing.image_url,
          phone: userData.phone ?? existing.phone,
          updated_at: now,
        })
        .eq('clerk_id', userData.clerkId)
        .select('*')
        .single()

      if (updateErr) {
        throw new Error(
          `Supabase users update failed (${updateErr.code || 'unknown'}): ${updateErr.message}`
        )
      }
      return await this.hydrateUser(updated)
    } catch (error) {
      console.error('[Supabase] Error in createOrUpdate user:', error)
      throw error
    }
  }

  /**
   * Update user profile fields
   */
  static async updateProfile(
    clerkId: string,
    profileData: Partial<Omit<CMSUser, '_id' | '_type' | 'clerkId'>>
  ): Promise<CMSUser> {
    try {
      const supabase = getSupabaseAdmin()
      const updatePayload: Record<string, unknown> = {
        updated_at: new Date().toISOString(),
      }

      if (profileData.email !== undefined) updatePayload.email = profileData.email
      if (profileData.firstName !== undefined) updatePayload.first_name = profileData.firstName
      if (profileData.lastName !== undefined) updatePayload.last_name = profileData.lastName
      if (profileData.fullName !== undefined) updatePayload.full_name = profileData.fullName
      if (profileData.imageUrl !== undefined) updatePayload.image_url = profileData.imageUrl
      if (profileData.phone !== undefined) updatePayload.phone = profileData.phone
      if (profileData.savedCart !== undefined) updatePayload.saved_cart = profileData.savedCart

      const { data, error } = await supabase
        .from('users')
        .update(updatePayload)
        .eq('clerk_id', clerkId)
        .select('*')
        .single()

      if (error) throw error
      return await this.hydrateUser(data)
    } catch (error) {
      console.error('[Supabase] Error updating user profile:', error)
      throw error
    }
  }

  /**
   * Add address to user
   */
  static async addAddress(clerkId: string, address: CMSUserAddress): Promise<CMSUser> {
    try {
      const supabase = getSupabaseAdmin()
      const userRow = await this.getUserRowByClerkId(clerkId)
      if (!userRow) throw new Error(`User not found for clerkId: ${clerkId}`)

      const ownerCol: OwnerColumn = cachedAddressOwnerCol || 'clerk_id'
      const ownerVal = ownerCol === 'clerk_id' ? clerkId : userRow.id
      const addressKey = address._key || `addr_${Date.now()}`

      const buildRow = (col: OwnerColumn, includeAddressKey: boolean) => {
        const row: Record<string, unknown> = {
          [col]: col === 'clerk_id' ? clerkId : userRow.id,
          label: address.label || 'Other',
          street: address.street || address.address || '',
          city: address.city,
          state: address.state,
          postal_code: address.postalCode,
          country: address.country || 'India',
          is_default: Boolean(address.isDefault),
        }
        if (includeAddressKey) {
          row.address_key = addressKey
        }
        return row
      }

      if (address.isDefault) {
        await supabase
          .from('user_addresses')
          .update({ is_default: false })
          .eq(ownerCol, ownerVal)
      }

      let { error } = await supabase
        .from('user_addresses')
        .insert(buildRow(ownerCol, true))

      if (error && isMissingColumnError(error, ownerCol)) {
        const fallbackCol: OwnerColumn = ownerCol === 'clerk_id' ? 'user_id' : 'clerk_id'
        cachedAddressOwnerCol = fallbackCol
        const retry = await supabase
          .from('user_addresses')
          .insert(buildRow(fallbackCol, true))
        error = retry.error

        if (error && isMissingColumnError(error, 'address_key')) {
          const retryNoKey = await supabase
            .from('user_addresses')
            .insert(buildRow(fallbackCol, false))
          error = retryNoKey.error
        }
      } else if (error && isMissingColumnError(error, 'address_key')) {
        const retryNoKey = await supabase
          .from('user_addresses')
          .insert(buildRow(ownerCol, false))
        error = retryNoKey.error
      }

      if (error) throw error

      return await this.hydrateUser(userRow)
    } catch (error) {
      console.error('[Supabase] Error adding address:', error)
      throw error
    }
  }

  /**
   * Remove address from user by addressKey (or row id)
   */
  static async removeAddress(clerkId: string, addressKey: string): Promise<void> {
    try {
      const supabase = getSupabaseAdmin()
      const userRow = await this.getUserRowByClerkId(clerkId)
      if (!userRow) return

      const ownerCol: OwnerColumn = cachedAddressOwnerCol || 'clerk_id'
      const ownerVal = ownerCol === 'clerk_id' ? clerkId : userRow.id

      let { error } = await supabase
        .from('user_addresses')
        .delete()
        .eq(ownerCol, ownerVal)
        .eq('address_key', addressKey)

      if (error && isMissingColumnError(error, ownerCol)) {
        const fallbackCol: OwnerColumn = ownerCol === 'clerk_id' ? 'user_id' : 'clerk_id'
        const fallbackVal = fallbackCol === 'clerk_id' ? clerkId : userRow.id
        cachedAddressOwnerCol = fallbackCol
        const retry = await supabase
          .from('user_addresses')
          .delete()
          .eq(fallbackCol, fallbackVal)
          .eq('address_key', addressKey)
        error = retry.error
      }

      if (error && isMissingColumnError(error, 'address_key')) {
        const activeCol: OwnerColumn = cachedAddressOwnerCol || ownerCol
        const activeVal = activeCol === 'clerk_id' ? clerkId : userRow.id
        const retryById = await supabase
          .from('user_addresses')
          .delete()
          .eq(activeCol, activeVal)
          .eq('id', addressKey)
        error = retryById.error
      }

      if (error) throw error
    } catch (error) {
      console.error('[Supabase] Error deleting address:', error)
      throw error
    }
  }

  /**
   * Replace entire wishlist for a user
   */
  static async updateWishlist(clerkId: string, productIds: string[]): Promise<CMSUser> {
    try {
      const supabase = getSupabaseAdmin()
      const userRow = await this.getUserRowByClerkId(clerkId)
      if (!userRow) throw new Error(`User not found for clerkId: ${clerkId}`)

      const ownerCol: OwnerColumn = cachedWishlistOwnerCol || 'clerk_id'
      const ownerVal = ownerCol === 'clerk_id' ? clerkId : userRow.id

      let { error: delError } = await supabase
        .from('user_wishlist')
        .delete()
        .eq(ownerCol, ownerVal)

      let activeCol = ownerCol
      let activeVal = ownerVal

      if (delError && isMissingColumnError(delError, ownerCol)) {
        activeCol = ownerCol === 'clerk_id' ? 'user_id' : 'clerk_id'
        activeVal = activeCol === 'clerk_id' ? clerkId : userRow.id
        cachedWishlistOwnerCol = activeCol
        const retryDel = await supabase
          .from('user_wishlist')
          .delete()
          .eq(activeCol, activeVal)
        delError = retryDel.error
      }

      if (delError) throw delError

      if (productIds.length > 0) {
        const rows = Array.from(new Set(productIds)).map((productId) => ({
          [activeCol]: activeVal,
          product_id: productId,
        }))
        const { error: insError } = await supabase.from('user_wishlist').insert(rows)
        if (insError) throw insError
      }

      return await this.hydrateUser(userRow)
    } catch (error) {
      console.error('[Supabase] Error updating wishlist:', error)
      throw error
    }
  }

  /**
   * Save cart to Supabase
   */
  static async saveCart(clerkId: string, cartItems: any[]): Promise<CMSUser> {
    return this.updateProfile(clerkId, { savedCart: cartItems })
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
    return this.saveCart(clerkId, [])
  }

  /**
   * Add product to user's wishlist
   */
  static async addToWishlist(clerkId: string, productId: string): Promise<CMSUser> {
    try {
      const supabase = getSupabaseAdmin()
      const userRow = await this.getUserRowByClerkId(clerkId)
      if (!userRow) throw new Error(`User not found for clerkId: ${clerkId}`)

      const ownerCol: OwnerColumn = cachedWishlistOwnerCol || 'clerk_id'
      const ownerVal = ownerCol === 'clerk_id' ? clerkId : userRow.id

      let { error } = await supabase
        .from('user_wishlist')
        .upsert(
          { [ownerCol]: ownerVal, product_id: productId },
          { onConflict: `${ownerCol},product_id`, ignoreDuplicates: true }
        )

      if (error && isMissingColumnError(error, ownerCol)) {
        const fallbackCol: OwnerColumn = ownerCol === 'clerk_id' ? 'user_id' : 'clerk_id'
        const fallbackVal = fallbackCol === 'clerk_id' ? clerkId : userRow.id
        cachedWishlistOwnerCol = fallbackCol
        const retry = await supabase
          .from('user_wishlist')
          .upsert(
            { [fallbackCol]: fallbackVal, product_id: productId },
            { onConflict: `${fallbackCol},product_id`, ignoreDuplicates: true }
          )
        error = retry.error
      }

      if (error) throw error
      return await this.hydrateUser(userRow)
    } catch (error) {
      console.error('[Supabase] Error adding to wishlist:', error)
      throw error
    }
  }

  /**
   * Remove product from user's wishlist
   */
  static async removeFromWishlist(clerkId: string, productId: string): Promise<CMSUser> {
    try {
      const supabase = getSupabaseAdmin()
      const userRow = await this.getUserRowByClerkId(clerkId)
      if (!userRow) throw new Error(`User not found for clerkId: ${clerkId}`)

      const ownerCol: OwnerColumn = cachedWishlistOwnerCol || 'clerk_id'
      const ownerVal = ownerCol === 'clerk_id' ? clerkId : userRow.id

      let { error } = await supabase
        .from('user_wishlist')
        .delete()
        .eq(ownerCol, ownerVal)
        .eq('product_id', productId)

      if (error && isMissingColumnError(error, ownerCol)) {
        const fallbackCol: OwnerColumn = ownerCol === 'clerk_id' ? 'user_id' : 'clerk_id'
        const fallbackVal = fallbackCol === 'clerk_id' ? clerkId : userRow.id
        cachedWishlistOwnerCol = fallbackCol
        const retry = await supabase
          .from('user_wishlist')
          .delete()
          .eq(fallbackCol, fallbackVal)
          .eq('product_id', productId)
        error = retry.error
      }

      if (error) throw error
      return await this.hydrateUser(userRow)
    } catch (error) {
      console.error('[Supabase] Error removing from wishlist:', error)
      throw error
    }
  }

  /**
   * Delete user by Clerk ID
   */
  static async delete(clerkId: string): Promise<void> {
    try {
      const supabase = getSupabaseAdmin()
      const { error } = await supabase.from('users').delete().eq('clerk_id', clerkId)
      if (error) throw error
    } catch (error) {
      console.error('[Supabase] Error deleting user:', error)
      throw error
    }
  }
}

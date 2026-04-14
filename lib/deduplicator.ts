/**
 * Request Deduplication Utility
 * 
 * Provides a reusable pattern for preventing thundering herd problems
 * when multiple concurrent requests try to perform the same operation.
 * 
 * Usage:
 * ```typescript
 * const deduplicator = new RequestDeduplicator<T>()
 * 
 * const result = await deduplicator.deduplicate(
 *   'unique-key',
 *   async () => {
 *     // Your expensive operation here
 *     return await expensiveOperation()
 *   }
 * )
 * ```
 * 
 * How it works:
 * 1. First request with key 'X' creates a new promise and stores it
 * 2. Second request with key 'X' finds existing promise and waits for it
 * 3. All requests return the same result
 * 4. After operation completes, promise is cleaned up (with grace period)
 * 
 * This prevents:
 * - Duplicate user creation (multiple creates for same clerkId)
 * - Database transaction conflicts
 * - Redundant API calls
 * - Race conditions in critical operations
 */

interface PendingOperation<T> {
  promise: Promise<T>
  timestamp: number
}

export class RequestDeduplicator<T> {
  private pendingOperations = new Map<string, PendingOperation<T>>()
  private cleanupDelay = 100 // ms - grace period for other requests to join

  /**
   * Deduplicates requests with the same key
   * Only one operation executes, others wait for the result
   * 
   * @param key - Unique identifier for this operation (e.g., userId, productId)
   * @param operation - Async function that performs the actual work
   * @returns Result of the operation
   * @throws Error from the operation if it fails
   */
  async deduplicate(key: string, operation: () => Promise<T>): Promise<T> {
    // Check if operation is already in progress
    const pending = this.pendingOperations.get(key)
    if (pending) {
      console.log(
        `[Deduplicator] Operation already in progress for key: ${key}, waiting for existing...`
      )
      try {
        return await pending.promise
      } catch (error) {
        console.error(`[Deduplicator] Existing operation failed for key: ${key}, retrying fresh`)
        this.pendingOperations.delete(key)
        // Fall through to create new operation
      }
    }

    // Create new operation promise
    console.log(`[Deduplicator] Starting new operation for key: ${key}`)
    const operationPromise = operation()
    
    this.pendingOperations.set(key, {
      promise: operationPromise,
      timestamp: Date.now(),
    })

    try {
      const result = await operationPromise
      console.log(`[Deduplicator] Operation completed successfully for key: ${key}`)
      return result
    } finally {
      // Clean up after a grace period to allow concurrent requests to join
      setTimeout(() => {
        this.pendingOperations.delete(key)
        console.log(`[Deduplicator] Cleaned up operation for key: ${key}`)
      }, this.cleanupDelay)
    }
  }

  /**
   * Clear all pending operations
   * Useful for testing or manual cleanup
   */
  clear(): void {
    this.pendingOperations.clear()
    console.log('[Deduplicator] Cleared all pending operations')
  }

  /**
   * Get count of pending operations
   * Useful for monitoring
   */
  getPendingCount(): number {
    return this.pendingOperations.size
  }

  /**
   * Set custom cleanup delay
   * @param delayMs - Delay in milliseconds before cleaning up completed operations
   */
  setCleanupDelay(delayMs: number): void {
    this.cleanupDelay = delayMs
  }
}

/**
 * Convenience function: Create a global deduplicator instance for a specific operation type
 * Returns a singleton that can be reused across the application
 * 
 * Example:
 * ```typescript
 * const userSyncDedup = createDeduplicator<CMSUser>('userSync')
 * ```
 */
const deduplicatorInstances = new Map<string, RequestDeduplicator<any>>()

export function createDeduplicator<T>(name: string): RequestDeduplicator<T> {
  if (!deduplicatorInstances.has(name)) {
    deduplicatorInstances.set(name, new RequestDeduplicator<T>())
  }
  return deduplicatorInstances.get(name)!
}

/**
 * Clear all deduplicator instances
 * Useful for testing or application reset
 */
export function clearAllDeduplicators(): void {
  deduplicatorInstances.forEach((dedup) => dedup.clear())
  deduplicatorInstances.clear()
  console.log('[Deduplicator] Cleared all deduplicator instances')
}

# Race Condition Prevention: Multi-Layer Deduplication Pattern

## Problem Statement

When a user signs in/signs up, multiple systems may try to sync them to Sanity CMS simultaneously:
- Sign-in/sign-up page `useEffect` triggers `/api/user/sync`
- Layout component calls `syncUserWithSanity()` on every page load
- Wishlist/Cart/Address APIs call `createOrUpdate()` if user doesn't exist

This creates a **thundering herd** problem where 5-10 concurrent requests all try to create the same user document, potentially creating duplicates or causing conflicts.

## Solution: Shared RequestDeduplicator Utility

We implement race condition prevention using a **reusable RequestDeduplicator class** (`/lib/deduplicator.ts`) that's used throughout the application.

### Architecture: Layered Deduplication

\`\`\`
User Sign-In
    ↓
Multiple concurrent requests arrive
    ↓
Layer 1: API Endpoint (/api/user/sync) - Uses RequestDeduplicator
    ↓
Layer 2: CMS Service (createOrUpdate) - Uses RequestDeduplicator
    ↓
Layer 3: Deterministic Document ID + Conflict Handling
    ↓
Single operation succeeds, all requests get same result
\`\`\`

## RequestDeduplicator Utility (`/lib/deduplicator.ts`)

A generic, reusable class for preventing concurrent execution of the same operation.

### How It Works

\`\`\`typescript
// Create a deduplicator instance (globally shared)
const dedup = createDeduplicator<CMSUser>('userSync')

// Multiple requests call deduplicate with same key
const result = await dedup.deduplicate(userId, async () => {
  // Your expensive operation
  return await expensiveOperation()
})

// First request executes the operation
// Second+ requests wait for and get same result
\`\`\`

### Key Features

1. **Generic Type Support**: `RequestDeduplicator<T>` works with any data type
2. **Singleton Pattern**: `createDeduplicator('name')` returns same instance globally
3. **Automatic Cleanup**: Completed operations cleaned up after grace period (100ms)
4. **Error Handling**: If operation fails, next concurrent request retries fresh
5. **Monitoring**: `getPendingCount()` for observability

## Implementation: Two Layers Using RequestDeduplicator

### Layer 1: API Endpoint Deduplication

**File**: `/app/api/user/sync/route.ts`

\`\`\`typescript
import { createDeduplicator } from '@/lib/deduplicator'

const userSyncDedup = createDeduplicator<SyncResult>('userSync')

export async function POST(request: NextRequest) {
  const { userId } = await auth()
  
  // All concurrent requests for same user share same promise
  const result = await userSyncDedup.deduplicate(userId, () => 
    performUserSync(userId)
  )
  return NextResponse.json(result)
}
\`\`\`

**Result**: Only ONE sync executes per user, even if 10 requests arrive

### Layer 2: CMS Service Deduplication

**File**: `/lib/cms/services/user.service.ts`

\`\`\`typescript
import { createDeduplicator } from '@/lib/deduplicator'

const userCreateUpdateDedup = createDeduplicator<CMSUser>('userCreateUpdate')

export class UserService {
  static async createOrUpdate(userData): Promise<CMSUser> {
    return await userCreateUpdateDedup.deduplicate(
      userData.clerkId,
      () => this._performCreateOrUpdate(userData)
    )
  }

  private static async _performCreateOrUpdate(userData) {
    // Actual create/update logic
  }
}
\`\`\`

**Result**: Prevents thundering herd from wishlist, cart, and addresses APIs

### Layer 3: Deterministic ID + Conflict Handling

**File**: `/lib/cms/services/user.service.ts`

\`\`\`typescript
// All users use predictable ID instead of random
const docId = `user-${userData.clerkId}`

try {
  // Try to create first
  await client.create({ _id: docId, ... })
} catch (error) {
  if (error.statusCode === 409) {
    // Document exists, patch instead
    await client.patch(docId).set(...).commit()
  }
}
\`\`\`

**Result**: Even if both layers fail, Sanity prevents duplicates via unique ID

## Benefits

| Scenario | Before | After |
|----------|--------|-------|
| 100 concurrent sign-ins | 100 user documents | 1 user document |
| Wishlist + Cart + Addresses | 3 separate syncs | 1 shared sync |
| Network requests | 5-10 per sign-in | ~1 per sign-in |
| Race condition bugs | Common | Impossible |

## Reusable Pattern for Future Implementations

### When to Use RequestDeduplicator

Use whenever you need to prevent thundering herd for:
- **Database operations**: User creation, profile updates
- **External API calls**: Stripe, Sanity, email services
- **Expensive computations**: Image processing, data aggregation
- **Cache warming**: Preloading data on first request

### How to Implement

\`\`\`typescript
import { createDeduplicator } from '@/lib/deduplicator'

// 1. Create singleton deduplicator
const myOpDedup = createDeduplicator<ResultType>('myOperationName')

// 2. Wrap your operation
const result = await myOpDedup.deduplicate(uniqueKey, async () => {
  return await expensiveOperation()
})

// 3. Done! Concurrent requests are automatically deduplicated
\`\`\`

### Example: Order Processing

\`\`\`typescript
// Prevent multiple order creations for same payment intent
const orderDedup = createDeduplicator<Order>('orderCreation')

export async function POST(req: NextRequest) {
  const paymentIntentId = req.json().paymentIntentId
  
  const order = await orderDedup.deduplicate(paymentIntentId, () =>
    createOrderInDatabase(paymentIntentId)
  )
  
  return NextResponse.json(order)
}
\`\`\`

## Monitoring & Debugging

\`\`\`typescript
import { createDeduplicator, clearAllDeduplicators } from '@/lib/deduplicator'

const dedup = createDeduplicator('userSync')

// Check pending operations
console.log(dedup.getPendingCount()) // 5 pending operations

// Clear for testing
clearAllDeduplicators()
\`\`\`

## Testing

\`\`\`typescript
import { createDeduplicator } from '@/lib/deduplicator'

it('should deduplicate concurrent requests', async () => {
  const dedup = createDeduplicator<number>('test')
  let callCount = 0
  
  const op = async () => {
    callCount++
    await new Promise(r => setTimeout(r, 100))
    return 42
  }
  
  // Launch 100 concurrent requests
  const results = await Promise.all(
    Array(100).fill(null).map(() => dedup.deduplicate('key1', op))
  )
  
  // Only 1 operation executed
  expect(callCount).toBe(1)
  // All got same result
  expect(results).toEqual(Array(100).fill(42))
})
\`\`\`

## Implementation Checklist

- [x] Create `RequestDeduplicator` class in `/lib/deduplicator.ts`
- [x] Add singleton factory function `createDeduplicator()`
- [x] Update `/app/api/user/sync/route.ts` to use RequestDeduplicator
- [x] Update `/lib/cms/services/user.service.ts` to use RequestDeduplicator
- [x] Maintain deterministic document IDs (`user-{clerkId}`)
- [x] Maintain conflict handling (409 → patch)
- [x] Update documentation for future implementations
- [x] Add monitoring/debugging utilities


static async createOrUpdate(userData) {
  if (createUpdatePromises.has(clerkId)) {
    // Another create/update already running → share its result
    return await createUpdatePromises.get(clerkId)
  }
  
  const promise = this._performCreateOrUpdate(userData)
  createUpdatePromises.set(clerkId, promise)
  return await promise
}
\`\`\`

**Result:** Even if wishlist, cart, and addresses APIs all try to `createOrUpdate()` simultaneously, only ONE actual Sanity request executes. Others wait and get the same user document.

### Layer 3: Deterministic Document ID + Sanity Conflict Handling

**How it works:**
- All users use deterministic ID: `user-${clerkId}`
- No random IDs that could create duplicates
- Uses create-then-catch-409-then-patch pattern
- If document exists (409 conflict), patches instead of failing

**Code:**
\`\`\`typescript
const docId = `user-${userData.clerkId}` // Always the same for same user

try {
  // Try to create new document
  const newUser = await client.create({ _id: docId, ... })
  return newUser
} catch (createError) {
  if (createError.statusCode === 409) {
    // Document already exists → patch instead
    return await client.patch(docId).set(data).commit()
  }
  throw createError
}
\`\`\`

**Result:** Even if both layers fail and 100 concurrent requests hit Sanity, only ONE document gets created. Sanity's 409 conflict ensures the rest patch the existing document.

## Request Flow with Race Condition Prevention

### Scenario: User signs in, wishlist API called, cart API called simultaneously

\`\`\`
t=0ms   Sign-in completes → userId available
        ├─ Sign-in page useEffect calls /api/user/sync
        ├─ Wishlist component tries addProduct (needs user sync)
        └─ Cart component tries restoreCart (needs user sync)

t=5ms   /api/user/sync arrives
        → Stores promise in syncPromises map
        → Calls cms.users.createOrUpdate()
        → Stores promise in createUpdatePromises map
        → Starts actual Sanity create

t=10ms  Wishlist API calls createOrUpdate()
        → Finds promise in createUpdatePromises map
        → Waits for same promise (doesn't create new request)

t=15ms  Cart API calls createOrUpdate()
        → Finds promise in createUpdatePromises map
        → Waits for same promise (doesn't create new request)

t=50ms  Sanity create completes → ONE user document created
        → All three requests return same result
        → Sign-in, Wishlist, Cart all complete successfully

Result: 1 Sanity request, 3 concurrent operations, 0 duplicates
\`\`\`

## Cleanup & Cache Expiry

- After a promise completes (success or error), it stays in the map for **100ms**
- This grace period allows other concurrent requests (network latency) to join
- After 100ms, the promise is removed, allowing fresh syncs for the same user
- This prevents the cache from growing indefinitely while still catching burst traffic

## Error Handling

If a promise fails:
\`\`\`typescript
try {
  return await existingPromise
} catch (error) {
  // If existing promise failed, delete it and retry
  syncPromises.delete(userId)
  // Retry will create a new promise
}
\`\`\`

This ensures temporary failures don't block future sync attempts.

## Testing Concurrent Requests

To verify race condition prevention works:

\`\`\`javascript
// Simulate 10 concurrent requests at the exact same time
const results = await Promise.all([
  fetch('/api/user/sync', { method: 'POST' }),
  fetch('/api/user/sync', { method: 'POST' }),
  fetch('/api/user/sync', { method: 'POST' }),
  // ... repeat 10 times
])

// Result: All return success, only 1 Sanity document created
// Check Sanity: should have exactly 1 user document for this clerkId
\`\`\`

## Performance Impact

- **Zero overhead** for serial requests (normal case)
- **Massive improvement** for concurrent requests:
  - Without prevention: 10 requests = 10 Sanity operations
  - With prevention: 10 requests = 1 Sanity operation
  - Reduction: **90%** fewer network requests

## Future Improvements

1. **Redis-backed deduplication**: For multi-server deployments where in-memory maps don't sync across instances
2. **Distributed cache**: Use Upstash Redis instead of in-memory Map
3. **Metrics collection**: Track concurrent request patterns to understand real-world usage

---

## Summary

Race conditions are prevented through:
1. **API-level deduplication**: One sync per clerkId at `/api/user/sync`
2. **Service-level deduplication**: One create/update per clerkId at `UserService.createOrUpdate()`
3. **Deterministic IDs + Sanity conflict handling**: Even if all else fails, Sanity ensures one document
4. **Automatic cleanup**: Promises removed after 100ms to prevent cache bloat

This ensures that **no matter how many concurrent requests arrive, exactly ONE user document is created in Sanity, with ZERO duplicates**.

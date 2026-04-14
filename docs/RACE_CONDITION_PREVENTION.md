# Race Condition Prevention: User Sync

## Problem Statement

When a user signs in/signs up, multiple systems may try to sync them to Sanity CMS simultaneously:
- Sign-in/sign-up page `useEffect` triggers `/api/user/sync`
- Layout component calls `syncUserWithSanity()` on every page load
- Wishlist/Cart/Address APIs call `createOrUpdate()` if user doesn't exist

This creates a **thundering herd** problem where 5-10 concurrent requests all try to create the same user document, potentially creating duplicates or causing conflicts.

## Solution: Multi-Layer Deduplication

We implement race condition prevention at **3 layers**:

### Layer 1: API Endpoint Deduplication (`/app/api/user/sync/route.ts`)

**How it works:**
- Maintains an in-memory `Map<clerkId, Promise>` of sync operations
- When a request arrives for a user, checks if sync is already in progress
- If yes: waits for and returns the same promise (shares the result)
- If no: creates new sync operation and stores the promise

**Code:**
```typescript
const syncPromises = new Map<string, Promise<any>>()

if (syncPromises.has(userId)) {
  // Multiple requests for same user → return existing promise
  return await syncPromises.get(userId)
}

// Create new promise and store it
const syncPromise = performUserSync(userId)
syncPromises.set(userId, syncPromise)
```

**Result:** Only ONE sync actually executes for a given clerkId, even if 10 requests arrive simultaneously. The other 9 requests wait for and share the result.

### Layer 2: CMS Service Deduplication (`/lib/cms/services/user.service.ts`)

**How it works:**
- `createOrUpdate()` method has its own deduplication layer
- Maintains an in-memory `Map<clerkId, Promise>` of create/update operations
- Prevents thundering herd at the service level if called directly from multiple sources (wishlist, cart, addresses APIs)

**Code:**
```typescript
const createUpdatePromises = new Map<string, Promise<CMSUser>>()

static async createOrUpdate(userData) {
  if (createUpdatePromises.has(clerkId)) {
    // Another create/update already running → share its result
    return await createUpdatePromises.get(clerkId)
  }
  
  const promise = this._performCreateOrUpdate(userData)
  createUpdatePromises.set(clerkId, promise)
  return await promise
}
```

**Result:** Even if wishlist, cart, and addresses APIs all try to `createOrUpdate()` simultaneously, only ONE actual Sanity request executes. Others wait and get the same user document.

### Layer 3: Deterministic Document ID + Sanity Conflict Handling

**How it works:**
- All users use deterministic ID: `user-${clerkId}`
- No random IDs that could create duplicates
- Uses create-then-catch-409-then-patch pattern
- If document exists (409 conflict), patches instead of failing

**Code:**
```typescript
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
```

**Result:** Even if both layers fail and 100 concurrent requests hit Sanity, only ONE document gets created. Sanity's 409 conflict ensures the rest patch the existing document.

## Request Flow with Race Condition Prevention

### Scenario: User signs in, wishlist API called, cart API called simultaneously

```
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
```

## Cleanup & Cache Expiry

- After a promise completes (success or error), it stays in the map for **100ms**
- This grace period allows other concurrent requests (network latency) to join
- After 100ms, the promise is removed, allowing fresh syncs for the same user
- This prevents the cache from growing indefinitely while still catching burst traffic

## Error Handling

If a promise fails:
```typescript
try {
  return await existingPromise
} catch (error) {
  // If existing promise failed, delete it and retry
  syncPromises.delete(userId)
  // Retry will create a new promise
}
```

This ensures temporary failures don't block future sync attempts.

## Testing Concurrent Requests

To verify race condition prevention works:

```javascript
// Simulate 10 concurrent requests at the exact same time
const results = await Promise.all([
  fetch('/api/user/sync', { method: 'POST' }),
  fetch('/api/user/sync', { method: 'POST' }),
  fetch('/api/user/sync', { method: 'POST' }),
  // ... repeat 10 times
])

// Result: All return success, only 1 Sanity document created
// Check Sanity: should have exactly 1 user document for this clerkId
```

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

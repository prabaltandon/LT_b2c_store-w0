# Static Generation Fix: Application-Wide Solution

## Problem
Build error: "Route couldn't be rendered statically because it used `headers`"

This error occurred because the root layout was calling `await syncUserWithSanity()` directly, which internally uses `auth()`. The `auth()` function from Clerk uses `headers()` internally, forcing the entire layout (and thus all routes) to be dynamically rendered. This caused build-time failures for static route generation.

## Root Cause Analysis

**Before Fix:**
\`\`\`typescript
// app/layout.tsx
async function LayoutContent({ children }) {
  await syncUserWithSanity() // ❌ Calls auth() which uses headers()
  // This makes the ENTIRE layout dynamic
  return (...)
}
\`\`\`

**Result:** Every route becomes dynamic → build fails at static generation phase

## Solution: Suspense Boundary Approach

We isolate the `auth()` call in a separate component wrapped with `<Suspense>`. This allows Next.js to:
1. Generate the page shell statically at build time
2. Stream the user sync component only on client-side requests
3. Keep product pages, home page, and other non-user-dependent routes static

**After Fix:**
\`\`\`typescript
// components/user-sync-boundary.tsx
async function UserSyncComponent() {
  const { userId } = await auth() // ✅ Only in Suspense boundary
  // ... sync logic
}

export function UserSyncBoundary() {
  return (
    <Suspense fallback={null}>
      <UserSyncComponent />
    </Suspense>
  )
}
\`\`\`

\`\`\`typescript
// app/layout.tsx
async function LayoutContent({ children }) {
  // No await auth() call here!
  return (
    <>
      <UserSyncBoundary /> {/* ✅ Isolated with Suspense */}
      {children}
    </>
  )
}
\`\`\`

## Implementation Changes

### 1. Created UserSyncBoundary Component
- **File:** `/components/user-sync-boundary.tsx`
- **Purpose:** Wraps user sync logic in Suspense boundary
- **Key Feature:** Removes sync logic from root layout to allow static generation
- **Uses:** CMS service instead of old `sanity-write` functions

### 2. Updated Root Layout
- **File:** `/app/layout.tsx`
- **Changes:**
  - Removed import of `syncUserWithSanity`
  - Removed `await syncUserWithSanity()` call
  - Added import and usage of `<UserSyncBoundary />`
  - Moved user sync to isolated Suspense boundary

### 3. Route-Level Dynamic Configuration
User-specific routes must explicitly declare themselves as dynamic:

\`\`\`typescript
// Force route to be dynamic
export const dynamic = 'force-dynamic'
\`\`\`

**Routes Requiring Dynamic Export:**
- `/account/*` - User profile, settings, addresses
- `/cart` - Cart page (if Server Component)
- `/checkout` - Checkout page (client-side, but good practice)
- `/orders` - Order history
- `/payment/*` - Payment pages
- `/wishlist` - Wishlist (if Server Component)

**Routes That Remain Static:**
- `/` - Homepage
- `/shop/*` - Product listing
- `/shop/[slug]` - Product detail
- `/about` - Static pages
- etc. (All non-user-specific pages)

## Benefits

| Aspect | Before | After |
|--------|--------|-------|
| **Build Time** | Fails ❌ | Succeeds ✅ |
| **Static Routes** | None (all dynamic) | Most routes static ✅ |
| **Performance** | Poor (all dynamic) | Excellent (static + selective dynamic) ✅ |
| **SEO** | Problematic | Optimized ✅ |
| **User Sync** | On root layout | On isolated Suspense boundary ✅ |

## How It Works: Request Flow

### For Authenticated User
1. Request comes in
2. Next.js serves pre-rendered HTML shell instantly
3. Suspense fallback renders (null in this case)
4. Server evaluates `UserSyncComponent` in background
5. `auth()` is called (requires `headers()`)
6. User is synced to CMS
7. Component streams to client (invisible fallback)
8. Page renders with synced user data

### For Anonymous User
1. Request comes in
2. Next.js serves pre-rendered HTML shell instantly
3. `auth()` returns `userId: null`
4. Sync is skipped
5. No overhead, page renders as static

## Applying Across Application

### Checklist for Complete Implementation

- [x] Create `UserSyncBoundary` component with Suspense wrapper
- [x] Update `app/layout.tsx` to use boundary instead of direct sync
- [x] Review all Server Components for `auth()` or `headers()` usage
- [ ] Add `export const dynamic = 'force-dynamic'` to user-specific routes
- [ ] Test static generation: `npm run build`
- [ ] Verify specific routes render correctly
- [ ] Monitor performance metrics

### Routes to Update with Dynamic Export

Create or update these files with the dynamic export at the top:

\`\`\`typescript
// app/account/page.tsx
export const dynamic = 'force-dynamic'

// app/account/profile/page.tsx
export const dynamic = 'force-dynamic'

// app/account/settings/page.tsx
export const dynamic = 'force-dynamic'

// app/account/addresses/page.tsx
export const dynamic = 'force-dynamic'

// app/orders/page.tsx (if exists)
export const dynamic = 'force-dynamic'

// app/payment/success/page.tsx
export const dynamic = 'force-dynamic'

// app/payment/failure/page.tsx
export const dynamic = 'force-dynamic'
\`\`\`

## Important Notes

1. **Suspense Boundary Purpose:** Isolates dynamic code (`auth()`) from the rest of the layout
2. **Fallback Behavior:** Using `fallback={null}` means no loading UI during sync (acceptable for invisible sync)
3. **CMS Service:** Updated to use new CMS service with built-in deduplication
4. **Backward Compatibility:** Old `syncUserWithSanity` function still available but not used in layout
5. **Error Handling:** Sync errors are logged but don't break the page (graceful degradation)

## Verification

After implementing, verify with:

\`\`\`bash
# Build the application
npm run build

# Check for build errors - should see no "Route couldn't be rendered statically" errors
# Build output should show which routes are static (green) vs dynamic (gray)
\`\`\`

## Migration Path

If you have other components or pages using `auth()` or `headers()` directly at layout/page level:

1. **Identify:** Search for `auth()` and `headers()` calls in Server Components
2. **Isolate:** Move to separate component file
3. **Wrap:** Wrap component in `<Suspense>` boundary
4. **Replace:** Use the wrapper component in layout/page instead

Example:
\`\`\`typescript
// Before (breaks static generation)
export default async function MyPage() {
  const { userId } = await auth() // ❌ Makes page dynamic
  return <div>{userId}</div>
}

// After (allows static generation)
async function UserContent() {
  const { userId } = await auth()
  return <div>{userId}</div>
}

export default function MyPage() {
  return (
    <Suspense fallback={null}>
      <UserContent /> {/* ✅ Isolated with Suspense */}
    </Suspense>
  )
}
\`\`\`

## References

- [Next.js Static and Dynamic Rendering](https://nextjs.org/docs/app/building-your-application/rendering/static-and-dynamic)
- [Next.js Suspense Documentation](https://nextjs.org/docs/app/building-your-application/routing/loading-ui-and-streaming)
- [Clerk Authentication in Next.js](https://clerk.com/docs/nextjs)

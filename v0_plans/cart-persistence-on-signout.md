# Codebase Cleanup & Refactor + Design System

## Overview - Part 1: Design System & Component Organization

Establish a comprehensive design system foundation and clean up redundant code. This will ensure consistent, maintainable, reusable components going forward.

### Phase 0: Create Design System Documentation

**File**: `/DESIGN_SYSTEM.md` (NEW - 500+ lines)

This document becomes the **single source of truth** for all future component additions and includes:

1. **Design Philosophy** - Core values (minimalism, sustainability, accessibility)
2. **Color Palette** - Complete OKLCH color reference with light/dark modes and usage guidelines
3. **Typography** - Font families (Inter, Playfair Display), type scale, line-height ratios
4. **Component Architecture** - Categorized components (Base → Feature → Page level)
5. **Spacing & Layout** - 8px base unit scale and common layout patterns
6. **Interactive Patterns** - Button variants (default, secondary, outline, ghost, destructive), sizes, and state feedback
7. **Responsive Design** - Mobile-first breakpoints (sm, md, lg, xl)
8. **Accessibility Guidelines** - Keyboard nav, color contrast, screen readers, WCAG 2.1 AA
9. **Component Checklist** - 10-point verification before adding new components
10. **Z-Index Reference** - Stacking hierarchy (navbar, dropdown, modal, tooltip)
11. **Animation Guidelines** - Transform-based animations, timing functions, motion accessibility
12. **Quick Reference** - Common color variables, spacing, and patterns for developers

**Why**: Every new component must align with this system. Developers must refer to this before creating anything.

### Phase 1: Remove Unused Code

1. **Delete** `/components/buy-now-button.tsx` - Unused Razorpay component (grep shows 0 imports, 1 single reference to filename only)
2. **Delete** `/lib/product-details-styles.ts` if unused (verify with grep)
3. Search for any dead imports after deletion

### Phase 2: Fix File Type Issues

1. **Rename** `/lib/email-templates.tsx` → `/lib/email-templates.ts` (utility functions, not React components)
2. **Update import** in `/app/api/payment/verify-payment/route.ts` to reference `.ts` not `.tsx`

### Phase 3: Consolidate Duplicate Page Components

**Current State**: 
- `/app/shop/men/page.tsx` + `ClientMenPage.tsx` (200+ lines)
- `/app/shop/women/page.tsx` + `women-client.tsx` (200+ lines)
- `/app/shop/kids/page.tsx` + `kids-client.tsx` (200+ lines)
- `/app/shop/featured/page.tsx` + `featured-client.tsx` (200+ lines)
- `/app/shop/new/page.tsx` + `new-arrivals-client.tsx` (200+ lines)

**Problem**: 95% identical code repeated 5 times (1000+ lines of duplication)

**Solution**: 
1. Create reusable **`ProductCategoryPage`** component
2. Accept props: `category`, `title`, `description`, `filter`, `sortOptions`
3. Update all 5 pages to use this single component
4. Delete all duplicate client components

**Benefits**:
- Single source of truth for product page logic
- 900+ lines removed
- Bug fixes apply to all categories automatically
- New features easier to implement

### Phase 4: Document Component Patterns

**File**: `/COMPONENT_PATTERNS.md` (NEW)

Provide visual examples and folder structure for common patterns:
- Feature component pattern (container + client logic)
- Page component pattern (server fetch + client render)
- Form component pattern (validation + submission)
- Card component pattern (header/content/footer)
- Modal/Dialog pattern

---

## Implementation Order

\`\`\`
1. Create /DESIGN_SYSTEM.md (reference document)
   ↓
2. Create /COMPONENT_PATTERNS.md (implementation examples)
   ↓
3. Delete unused code (buy-now-button, etc)
   ↓
4. Fix file types (email-templates.tsx → .ts)
   ↓
5. Consolidate shop pages (create ProductCategoryPage)
   ↓
6. Delete duplicate client components
   ↓
7. Update all imports and verify no broken references
\`\`\`

---

## Files to Create

1. `/DESIGN_SYSTEM.md` - Design system documentation (master reference)
2. `/COMPONENT_PATTERNS.md` - Component patterns and examples
3. `/components/product-category-page.tsx` - Reusable category page component

## Files to Modify

1. `/app/shop/men/page.tsx` - Use ProductCategoryPage
2. `/app/shop/women/page.tsx` - Use ProductCategoryPage
3. `/app/shop/kids/page.tsx` - Use ProductCategoryPage
4. `/app/shop/featured/page.tsx` - Use ProductCategoryPage
5. `/app/shop/new/page.tsx` - Use ProductCategoryPage
6. `/app/api/payment/verify-payment/route.ts` - Update email-templates import

## Files to Delete

1. `/components/buy-now-button.tsx` - Unused Razorpay button
2. `/lib/product-details-styles.ts` - If unused (verify)
3. `/app/shop/men/ClientMenPage.tsx` - Duplicate page logic
4. `/app/shop/women/women-client.tsx` - Duplicate page logic
5. `/app/shop/kids/kids-client.tsx` - Duplicate page logic
6. `/app/shop/featured/featured-client.tsx` - Duplicate page logic
7. `/app/shop/new/new-arrivals-client.tsx` - Duplicate page logic
8. `/lib/email-templates.tsx` - Rename to .ts

---

## Expected Results

✅ Design system documentation established (single source of truth)  
✅ 1000+ lines of duplicate code removed  
✅ Consistent component patterns documented  
✅ 5 shop pages → 1 reusable component  
✅ File types corrected (tsx vs ts)  
✅ Setup for future component additions with clear guidelines  

---

## Original Plan (Cart Persistence) Below

## Overview - Part 2: Cart Persistence on Sign Out
Implement functionality to save shopping cart to CMS when user signs out, and restore it when user signs back in (on same or different device). Cart should also be persistable manually and cleared on successful order placement.

## Current State
- Cart is managed in client-side context (`/contexts/cart-context.tsx`) with localStorage persistence
- User schema in Sanity has addresses, wishlist, but no cart field
- Sign out happens in navbar (`/components/navbar.tsx`)
- Clerk authentication is used for user management
- Existing API routes follow the pattern in `/app/api/user/`

## Implementation Plan

### 1. Extend User Schema in Sanity
**File**: `/sanity/schemaTypes/user.ts`
- Add `savedCart` array field to store cart items
- Structure: array of objects with product details (productId, size, color, quantity, price, etc.)

### 2. Create Cart Persistence API Endpoints
**File**: `/app/api/user/cart/route.ts` (NEW)
- GET: Fetch saved cart from Sanity for authenticated user
- POST: Save current cart to Sanity for authenticated user
- DELETE: Clear saved cart from Sanity

**File**: `/app/api/user/cart/clear/route.ts` (NEW)
- DELETE: Clear saved cart (used after successful order)

### 3. Update Cart Context
**File**: `/contexts/cart-context.tsx`
- Add `syncCartToSanity()` function - saves cart to Sanity
- Add `loadCartFromSanity()` function - loads cart from Sanity
- Add `clearSavedCart()` function - clears cart from Sanity
- Ensure localStorage still works for local persistence

### 4. Handle Sign Out Flow
**File**: `/components/navbar.tsx`
- Before signing out, call API to save current cart to Sanity
- Show loading state while saving
- Then proceed with sign out

### 5. Handle Sign In Flow
**File**: Create `/components/cart-restoration.tsx` (NEW)
- Client component that runs after user signs in
- Fetches saved cart from Sanity if it exists
- Merges with any existing local cart (optional - can override)
- Displays notification if cart was restored

### 6. Integrate Cart Restoration in Layout
**File**: `/app/layout.tsx`
- Add CartRestoration component to run on mount when user is signed in

### 7. Clear Cart on Successful Order
**File**: `/app/api/checkout/route.ts` or payment webhook
- After successful payment, call cart clear endpoint
- Clear localStorage cart
- This prevents cart from being restored if user signs out

## Data Flow

### Sign Out Flow:
1. User clicks "Sign Out" button
2. Cart context calls `syncCartToSanity()` which POSTs to `/api/user/cart`
3. Cart items saved in Sanity user document under `savedCart`
4. Sign out completes
5. localStorage cart also cleared by CartProvider

### Sign In Flow (New Session/Device):
1. User signs in via Clerk
2. Layout detects signed-in user
3. `CartRestoration` component fetches cart from `/api/user/cart`
4. If cart exists in Sanity, it's loaded into cart context
5. If local cart also exists, user can choose to merge or override

### Order Placement Flow:
1. Payment successful
2. Order webhook/API calls `/api/user/cart/clear`
3. Saved cart deleted from Sanity
4. localStorage cleared

### Manual Clear:
1. User clicks "Clear Cart" in cart page
2. Calls `clearCart()` from context
3. Also calls `clearSavedCart()` to remove from Sanity
4. Both localStorage and Sanity cart cleared

## Technical Details
- Use Clerk's `useUser()` hook to get current user ID
- Pass user clerkId when making API calls
- Cart API endpoints check user authentication via Clerk session
- Sanity queries use clerkId to find and update user document
- Error handling for network failures - fall back to localStorage only

## Files to Create
1. `/app/api/user/cart/route.ts` - Cart GET/POST/DELETE endpoints
2. `/app/api/user/cart/clear/route.ts` - Clear cart endpoint
3. `/components/cart-restoration.tsx` - Client component to restore cart after sign in

## Files to Modify
1. `/sanity/schemaTypes/user.ts` - Add savedCart field
2. `/contexts/cart-context.tsx` - Add Sanity sync functions
3. `/components/navbar.tsx` - Save cart before sign out
4. `/app/layout.tsx` - Add cart restoration component
5. `/app/api/checkout/route.ts` - Clear saved cart on successful order (if webhook exists, update that instead)

## Considerations
- Cart sync is async - show loading state to prevent multiple submissions
- Handle case where user has cart on device A, signs in on device B, signs out on B (device A cart should remain intact)
- Consider versioning if schema changes in future
- Only sync cart when user is authenticated (check Clerk session)

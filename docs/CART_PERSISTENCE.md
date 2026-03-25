# Cart Persistence Feature Documentation

## Overview

This feature saves shopping cart items to the database when a user signs out, allowing them to restore the same cart when signing back in from the same device or a different device.

## How It Works

### 1. **Cart Sign Out Flow**
When a user clicks "Sign Out":
- The navbar calls `syncCartToSanity()` to save the current cart to the database
- All cart items are stored in the user's `savedCart` field in Sanity
- After cart is saved, the user is signed out
- The local cart is cleared from localStorage

### 2. **Cart Sign In Flow**
When a user signs in (on any device):
- The `CartRestoration` component detects the signed-in user
- It fetches the saved cart from the database via `/api/user/cart`
- If a saved cart exists, it's loaded into the cart context
- The user sees their previous cart items

### 3. **Manual Cart Clear**
When a user manually clears their cart:
- Both local localStorage and the saved cart in Sanity are cleared
- This can only be done when items are in the cart

### 4. **Order Placement**
When an order is successfully placed:
- Call `DELETE /api/user/cart/clear` to clear the saved cart
- This prevents the cart from being restored after checkout
- Local localStorage is also cleared

## API Endpoints

### GET /api/user/cart
Fetch the user's saved cart from Sanity.

**Response:**
\`\`\`json
{
  "success": true,
  "cart": [
    {
      "id": "unique-id",
      "productId": "product-123",
      "productName": "T-Shirt",
      "price": 1299,
      "quantity": 2,
      "size": "M",
      "color": "Black",
      "gender": "women"
    }
  ]
}
\`\`\`

### POST /api/user/cart
Save the current cart to Sanity.

**Request Body:**
\`\`\`json
{
  "cart": [
    {
      "id": "unique-id",
      "productId": "product-123",
      "productName": "T-Shirt",
      "price": 1299,
      "quantity": 2,
      "size": "M",
      "color": "Black",
      "gender": "women"
    }
  ]
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "message": "Cart saved successfully",
  "cartItemCount": 1
}
\`\`\`

### DELETE /api/user/cart
Clear the saved cart in Sanity.

**Response:**
\`\`\`json
{
  "success": true,
  "message": "Saved cart cleared successfully"
}
\`\`\`

### DELETE /api/user/cart/clear
Clear the saved cart after successful order placement.

**Response:**
\`\`\`json
{
  "success": true,
  "message": "Saved cart cleared successfully after order"
}
\`\`\`

## Component Reference

### CartRestoration
**File:** `/components/cart-restoration.tsx`

This client component runs in the layout and automatically restores the cart when a user signs in.

**Usage:**
\`\`\`tsx
import { CartRestoration } from '@/components/cart-restoration'

export default function RootLayout({ children }) {
  return (
    <CartProvider>
      <CartRestoration />
      {children}
    </CartProvider>
  )
}
\`\`\`

## Context Functions

### useCart() Hook

\`\`\`tsx
const {
  items,
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  totalItems,
  totalPrice,
  syncCartToSanity,      // New: Save cart to Sanity
  loadCartFromSanity,    // New: Load cart from Sanity
  clearSavedCart,        // New: Clear saved cart in Sanity
} = useCart()
\`\`\`

#### syncCartToSanity()
Saves the current cart to Sanity. Called automatically before sign out.

\`\`\`tsx
try {
  await syncCartToSanity()
} catch (error) {
  console.error('Failed to sync cart:', error)
}
\`\`\`

#### loadCartFromSanity()
Loads the saved cart from Sanity and restores it. Called automatically after sign in.

\`\`\`tsx
try {
  await loadCartFromSanity()
} catch (error) {
  console.error('Failed to load cart:', error)
}
\`\`\`

#### clearSavedCart()
Clears the saved cart from Sanity. Called when user manually clears cart or after successful order.

\`\`\`tsx
try {
  await clearSavedCart()
} catch (error) {
  console.error('Failed to clear saved cart:', error)
}
\`\`\`

## Database Schema

### User Document (Sanity)

Added field to user schema:

\`\`\`typescript
{
  name: "savedCart",
  title: "Saved Cart",
  type: "array",
  of: [{
    type: "object",
    fields: [
      { name: "id", title: "Item ID", type: "string" },
      { name: "productId", title: "Product ID", type: "string" },
      { name: "productName", title: "Product Name", type: "string" },
      { name: "price", title: "Price", type: "number" },
      { name: "quantity", title: "Quantity", type: "number" },
      { name: "size", title: "Size", type: "string" },
      { name: "color", title: "Color", type: "string" },
      { name: "gender", title: "Gender", type: "string" },
      { name: "slug", title: "Product Slug", type: "string" },
      {
        name: "image",
        title: "Product Image",
        type: "object",
        fields: [{ name: "asset", ... }]
      }
    ]
  }],
  description: "Array of cart items saved when user signs out"
}
\`\`\`

## Implementation Details

### Navbar Changes
- Added `isSigningOut` state to prevent multiple sign out requests
- `handleSignOut()` function now calls `syncCartToSanity()` before signing out
- Shows "Signing out..." text during the sync process

### Cart Context Changes
- Added `useUser()` hook to detect authentication state
- Added `isSyncing` state to prevent concurrent sync operations
- localStorage persistence still works for offline capability
- All new methods include proper error handling

### Layout Changes
- `CartRestoration` component added to `/app/layout.tsx`
- Placed inside `CartProvider` to ensure cart context is available

## Error Handling

All cart operations include error handling:

- Network failures: Logs error but continues (graceful degradation)
- User not found: Returns 404 error
- Unauthorized requests: Returns 401 error
- Malformed data: Returns 400 error with specific validation messages

## Security

- All cart operations require Clerk authentication (`useAuth()`)
- Server-side auth check on all API endpoints
- User can only access their own cart
- Sanity write client used for secure server-side operations

## Testing

### Manual Testing Flow

1. **Sign Out with Cart:**
   - Add items to cart
   - Sign out
   - Verify cart is saved (check Sanity studio)
   - Verify localStorage is cleared

2. **Sign In and Restore:**
   - Sign in on same or different device
   - Verify cart items appear
   - Verify items are correct (name, price, quantity)

3. **Manual Clear:**
   - Add items to cart
   - Click "Clear Cart" button
   - Verify local cart is empty
   - Sign out and sign in
   - Verify cart is still empty

4. **After Order:**
   - Place an order
   - Call `DELETE /api/user/cart/clear`
   - Sign out and sign in
   - Verify cart is empty

## Debugging

Enable debug logs in browser console to track cart operations:

\`\`\`
[v0] User signed in, loading cart from Sanity
[v0] Loading cart from Sanity
[v0] Loaded 2 items from Sanity
[v0] Starting sign out process, syncing cart...
[v0] Syncing cart to Sanity with 3 items
[v0] Cart synced successfully
\`\`\`

## Future Enhancements

- Add cart expiration (e.g., clear saved cart after 30 days of inactivity)
- Add merge option: Allow users to choose between merging or replacing cart when signing in on a new device
- Add cart version field to handle schema migrations
- Add cart item timestamps to track when items were added
- Add cart preview notification showing number of saved items after sign in

## Related Files

- `/contexts/cart-context.tsx` - Cart context and hooks
- `/components/navbar.tsx` - Sign out with cart sync
- `/components/cart-restoration.tsx` - Automatic cart restoration
- `/app/layout.tsx` - Layout with cart restoration component
- `/app/cart/page.tsx` - Cart page with clear functionality
- `/sanity/schemaTypes/user.ts` - User schema with savedCart field
- `/app/api/user/cart/route.ts` - Cart API endpoints
- `/app/api/user/cart/clear/route.ts` - Clear cart after order endpoint

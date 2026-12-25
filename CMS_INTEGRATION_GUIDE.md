# CMS Integration Guide

## Overview

The CMS layer provides a complete abstraction of Sanity functionality. All data operations go through typed services, making the application CMS-agnostic and testable.

## Architecture

\`\`\`
Application Code
    ↓
CMS Facade (/lib/cms/index.ts)
    ↓
Services (product, order, user)
    ↓
GROQ Queries Layer
    ↓
CMS Client Config
    ↓
Sanity
\`\`\`

## File Structure

\`\`\`
/lib/cms/
├── index.ts                    # Main export (facade)
├── config/
│   └── client.ts              # Sanity client initialization
├── types/
│   └── index.ts               # All TypeScript types
├── queries/
│   └── groq.ts                # GROQ query definitions
└── services/
    ├── product.service.ts     # Product operations
    ├── order.service.ts       # Order operations
    └── user.service.ts        # User operations
\`\`\`

## Usage Examples

### Products

\`\`\`typescript
import { cms } from '@/lib/cms'

// Get product by slug
const product = await cms.products.getBySlug('luxury-tshirt')

// Get products by category
const mensProducts = await cms.products.getByCategory('t-shirts')

// Get featured products
const featured = await cms.products.getFeatured()

// Search products
const results = await cms.products.search('cotton')
\`\`\`

### Orders

\`\`\`typescript
import { cms } from '@/lib/cms'

// Get user's orders
const orders = await cms.orders.getByClerkId('user_123')

// Get specific order
const order = await cms.orders.getById('order_id')

// Create order
const newOrder = await cms.orders.create({
  orderNumber: 'ORD-20240101-001',
  clerkId: 'user_123',
  status: 'pending',
  items: [...],
  customerName: 'John Doe',
  customerEmail: 'john@example.com',
  phone: '+91999999999',
  shippingAddress: {...},
  totalAmount: 5000,
  payment: { status: 'pending' },
})

// Update order status
await cms.orders.updateStatus(orderId, 'payment_confirmed')

// Update payment info
await cms.orders.updatePaymentInfo(orderId, {
  status: 'success',
  paymentId: 'pay_123',
  transactionId: 'txn_123',
})

// Update invoice details
await cms.orders.updateInvoiceDetails(orderId, {
  zohoInvoiceId: 'inv_123',
  invoiceShareLink: 'https://share.zoho.com/...',
})
\`\`\`

### Users

\`\`\`typescript
import { cms } from '@/lib/cms'

// Get user by Clerk ID
const user = await cms.users.getByClerkId('user_123')

// Create user
const newUser = await cms.users.create({
  clerkId: 'user_123',
  email: 'john@example.com',
  firstName: 'John',
  lastName: 'Doe',
  fullName: 'John Doe',
})

// Update profile
await cms.users.updateProfile('user_123', {
  phone: '+91999999999',
  imageUrl: 'https://...',
})

// Add address
await cms.users.addAddress('user_123', {
  address: '123 Main St',
  city: 'Mumbai',
  state: 'MH',
  postalCode: '400001',
  country: 'India',
  label: 'Home',
})

// Wishlist
await cms.users.addToWishlist('user_123', 'product_123')
await cms.users.removeFromWishlist('user_123', 'product_123')

// Cart
await cms.users.saveCart('user_123', cartItems)
const cart = await cms.users.getCart('user_123')
await cms.users.clearCart('user_123')
\`\`\`

## Migration from Old Code

### Before (Direct Sanity Imports)

\`\`\`typescript
import { getSanityWriteClient } from '@/lib/sanity'
import { sanityFetch } from '@/lib/sanity'

const client = getSanityWriteClient()
const order = await sanityFetch({
  query: `*[_type == "order" && _id == $id][0]`,
  params: { id: 'order_123' },
})

await client
  .patch('order_123')
  .set({ status: 'shipped' })
  .commit()
\`\`\`

### After (CMS Services)

\`\`\`typescript
import { cms } from '@/lib/cms'

const order = await cms.orders.getById('order_123')
await cms.orders.updateStatus('order_123', 'shipped')
\`\`\`

## Adding New Services

1. Create a new service file: `/lib/cms/services/new-service.ts`
2. Add queries to `/lib/cms/queries/groq.ts`
3. Add types to `/lib/cms/types/index.ts`
4. Export from `/lib/cms/index.ts`

Example:

\`\`\`typescript
// /lib/cms/services/collection.service.ts
import { cmsFetch } from '../config/client'
import type { CMSCollection } from '../types'

export class CollectionService {
  static async getAll(): Promise<CMSCollection[]> {
    return cmsFetch<CMSCollection[]>({
      query: GET_ALL_COLLECTIONS,
      tags: ['collections'],
    })
  }
}

// /lib/cms/index.ts
import { CollectionService } from './services/collection.service'

export const cms = {
  products: ProductService,
  orders: OrderService,
  users: UserService,
  collections: CollectionService, // Add here
}
\`\`\`

## Benefits of This Architecture

1. **Single Source of Truth** - All data logic in one place
2. **Type-Safe** - Full TypeScript support with proper types
3. **Testable** - Easy to mock services for testing
4. **Maintainable** - Clear separation of concerns
5. **CMS-Agnostic** - Easy to swap Sanity for another CMS
6. **Consistent Errors** - Unified error handling
7. **Reusable** - Import from anywhere in the app
8. **Scalable** - Add new services without changing existing code

## Tips

- Always use `cms` facade, never import services directly
- Services are static classes (no instantiation needed)
- All methods handle errors with try/catch
- Queries use cache tags for optimal Next.js revalidation
- Write operations always update `updatedAt` timestamp
- Use the types exported from CMS for type safety

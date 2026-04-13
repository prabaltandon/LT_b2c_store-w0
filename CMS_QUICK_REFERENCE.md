# CMS Quick Reference

## Import Pattern

\`\`\`typescript
import { cms } from '@/lib/cms'
\`\`\`

## Products

\`\`\`typescript
// Get single product
await cms.products.getBySlug('product-slug')
await cms.products.getById('product_id')

// Get multiple products
await cms.products.getAll()
await cms.products.getByCategory('t-shirts')
await cms.products.getByGender('men')
await cms.products.getFeatured()
await cms.products.getColorsByCategory('shirts')

// Search
await cms.products.search('cotton')
\`\`\`

## Orders

\`\`\`typescript
// Read
await cms.orders.getById('order_id')
await cms.orders.getByOrderNumber('ORD-123')
await cms.orders.getByClerkId('user_id')
await cms.orders.getRecent()

// Create & Update
await cms.orders.create({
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

await cms.orders.updateStatus(orderId, 'payment_confirmed')
await cms.orders.updatePaymentInfo(orderId, { status: 'success', ... })
await cms.orders.updateInvoiceDetails(orderId, { zohoInvoiceId: '...', ... })
await cms.orders.cancel(orderId)
\`\`\`

## Users

\`\`\`typescript
// Read
await cms.users.getByClerkId('user_123')
await cms.users.getByEmail('john@example.com')

// Create & Update
await cms.users.create({
  clerkId: 'user_123',
  email: 'john@example.com',
  firstName: 'John',
  lastName: 'Doe',
})

await cms.users.updateProfile('user_123', { phone: '+91999999999' })
await cms.users.addAddress('user_123', { address: '123 Main St', ... })

// Wishlist
await cms.users.addToWishlist('user_123', 'product_id')
await cms.users.removeFromWishlist('user_123', 'product_id')

// Cart
await cms.users.saveCart('user_123', cartItems)
const cart = await cms.users.getCart('user_123')
await cms.users.clearCart('user_123')
\`\`\`

## Types

\`\`\`typescript
import type { CMSProduct, CMSOrder, CMSUser, CMSCollection } from '@/lib/cms'
\`\`\`

## Error Handling

All methods throw errors. Wrap in try-catch:

\`\`\`typescript
try {
  const product = await cms.products.getBySlug('test')
} catch (error) {
  console.error('Failed to fetch product:', error)
  // Handle error
}
\`\`\`

## Advanced: Using Read Client

\`\`\`typescript
import { cmsReadClient, cmsFetch } from '@/lib/cms'

// Raw GROQ query (advanced usage only)
const data = await cmsFetch({
  query: `*[_type == "product"][0..10]`,
  tags: ['products'],
})
\`\`\`

## Advanced: Using Write Client

\`\`\`typescript
import { getCmsWriteClient } from '@/lib/cms'

// Direct write operations (use services when possible)
const client = getCmsWriteClient()
await client
  .patch('document_id')
  .set({ field: 'value' })
  .commit()
\`\`\`

## Cache Tags

Services automatically set cache tags. For revalidation:

\`\`\`typescript
// In Server Actions
'use server'
import { revalidateTag } from 'next/cache'

export async function updateProductCache() {
  revalidateTag('products')
  revalidateTag('products-featured')
}
\`\`\`

## Common Patterns

### Component with Product

\`\`\`typescript
import { cms } from '@/lib/cms'

export async function ProductCard({ slug }) {
  const product = await cms.products.getBySlug(slug)
  if (!product) return <div>Not found</div>
  
  return <div>{product.name} - ₹{product.price}</div>
}
\`\`\`

### API Route with Orders

\`\`\`typescript
import { cms } from '@/lib/cms'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const clerkId = searchParams.get('clerkId')
  
  try {
    const orders = await cms.orders.getByClerkId(clerkId)
    return NextResponse.json(orders)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 })
  }
}
\`\`\`

### Server Action with User

\`\`\`typescript
'use server'
import { cms } from '@/lib/cms'
import { revalidateTag } from 'next/cache'

export async function addToWishlist(clerkId: string, productId: string) {
  try {
    await cms.users.addToWishlist(clerkId, productId)
    revalidateTag(`user-${clerkId}`)
    return { success: true }
  } catch (error) {
    return { error: 'Failed to add to wishlist' }
  }
}
\`\`\`

## See Also

- Complete guide: `/CMS_INTEGRATION_GUIDE.md`
- Implementation details: `/CMS_SEPARATION_COMPLETE.md`
- Design system: `/DESIGN_SYSTEM.md`

# Component Patterns - Implementation Guide

This document shows practical examples and patterns for building consistent components in the Lagorithreads application. Refer to `/DESIGN_SYSTEM.md` for all design specifications.

## Table of Contents
1. Folder Structure
2. Feature Component Pattern
3. Page Component Pattern
4. Form Component Pattern
5. Card Component Pattern
6. Button Group Pattern
7. Modal Component Pattern
8. Common Anti-Patterns to Avoid

---

## 1. Folder Structure

### Component Organization
\`\`\`
components/
├── ui/                          # Base components (shadcn/ui)
│   ├── button.tsx
│   ├── card.tsx
│   ├── input.tsx
│   ├── dialog.tsx
│   └── ...
├── add-to-cart.tsx             # Feature: Add to cart functionality
├── product-card.tsx            # Feature: Product card display
├── checkout-form.tsx           # Feature: Checkout form
├── navbar.tsx                  # Feature: Navigation
├── product-category-page.tsx   # Reusable: Category listing
├── cart-restoration.tsx        # Feature: Cart restoration on sign-in
└── client-footer.tsx           # Feature: Footer display

contexts/
├── cart-context.tsx            # Cart state management
├── policies-context.tsx        # Policies state management
└── ...

lib/
├── utils.ts                    # Utility functions (cn, formatting)
├── sanity-queries.ts           # Sanity CMS queries
├── ses-service.ts              # AWS SES email service
├── zoho-service.ts             # Zoho invoice service
├── email-templates.ts          # Email template functions
└── ...

app/
├── page.tsx                    # Home page
├── layout.tsx                  # Root layout
├── shop/
│   ├── page.tsx               # Shop landing (uses ProductCategoryPage)
│   ├── men/page.tsx           # Men products (uses ProductCategoryPage)
│   ├── women/page.tsx         # Women products (uses ProductCategoryPage)
│   ├── kids/page.tsx          # Kids products (uses ProductCategoryPage)
│   └── ...
├── api/
│   ├── user/
│   │   ├── cart/route.ts      # Cart API endpoints
│   │   └── addresses/route.ts
│   ├── checkout/route.ts
│   ├── payment/route.ts
│   └── webhooks/cashfree/route.ts
└── ...
\`\`\`

### Rules
1. One component per file
2. Component name = file name (PascalCase)
3. Co-located utilities with component in same folder
4. Keep folder depth shallow (max 3 levels)

---

## 2. Feature Component Pattern

Feature components encapsulate a specific business feature with state, effects, and interactions.

### Example: AddToCart Component

\`\`\`tsx
// components/add-to-cart.tsx
'use client'

import { useState } from 'react'
import { useCart } from '@/contexts/cart-context'
import { Button } from '@/components/ui/button'
import { ShoppingCart } from 'lucide-react'

interface AddToCartProps {
  productId: string
  productName: string
  price: number
  size: string
  color: string
  stock: number
  quantity?: number
}

/**
 * AddToCart Button Component
 * Handles adding a product to cart with validation.
 * 
 * @param productId - Unique product identifier
 * @param productName - Name for cart display
 * @param price - Price in paise
 * @param size - Selected size
 * @param color - Selected color
 * @param stock - Available stock
 * @param quantity - Quantity to add (default: 1)
 */
export function AddToCart({
  productId,
  productName,
  price,
  size,
  color,
  stock,
  quantity = 1,
}: AddToCartProps) {
  const { addItem } = useCart()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleAddToCart = async () => {
    try {
      setIsLoading(true)
      setError(null)

      // Validation
      if (!size) {
        setError('Please select a size')
        return
      }

      if (!color) {
        setError('Please select a color')
        return
      }

      if (quantity > stock) {
        setError('Not enough stock available')
        return
      }

      // Add to cart
      addItem({
        productId,
        productName,
        price,
        size,
        color,
        quantity,
      })

      // Success feedback could go here (toast notification)
    } catch (err) {
      setError('Failed to add item to cart')
      console.error('[AddToCart] Error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        onClick={handleAddToCart}
        disabled={isLoading || stock === 0}
        size="lg"
        className="w-full"
      >
        <ShoppingCart className="mr-2" />
        {isLoading ? 'Adding...' : stock === 0 ? 'Out of Stock' : 'Add to Cart'}
      </Button>
      
      {error && (
        <p className="text-destructive text-sm font-medium">
          {error}
        </p>
      )}
    </div>
  )
}
\`\`\`

### Pattern Characteristics
- ✅ Encapsulates state (isLoading, error)
- ✅ Handles validation
- ✅ Has clear error states
- ✅ Props fully typed with JSDoc
- ✅ Marked as 'use client' (interactive)
- ✅ Semantic HTML (button, text)
- ✅ Accessibility: aria-labels where needed

---

## 3. Page Component Pattern

Page components composed of server + client logic, following App Router patterns.

### Example: ProductCategoryPage (Reusable)

\`\`\`tsx
// components/product-category-page.tsx
'use client'

import { useState } from 'react'
import { ProductCard } from '@/components/product-card'
import { Button } from '@/components/ui/button'

interface Product {
  _id: string
  name: string
  slug: string
  price: number
  category: string
  image: {
    asset: {
      url: string
    }
  }
  rating?: number
  reviews?: number
  stock: number
}

interface ProductCategoryPageProps {
  products: Product[]
  category: 'men' | 'women' | 'kids' | 'new' | 'featured'
  title: string
  description?: string
}

/**
 * ProductCategoryPage - Reusable category listing component
 * Displays products in a responsive grid with filtering/sorting.
 */
export function ProductCategoryPage({
  products,
  category,
  title,
  description,
}: ProductCategoryPageProps) {
  const [sortBy, setSortBy] = useState<'newest' | 'price-low' | 'price-high' | 'rating'>('newest')
  const [filteredProducts, setFilteredProducts] = useState(products)

  // Sort products
  const handleSort = (newSort: typeof sortBy) => {
    setSortBy(newSort)
    
    let sorted = [...products]
    
    switch (newSort) {
      case 'price-low':
        sorted.sort((a, b) => a.price - b.price)
        break
      case 'price-high':
        sorted.sort((a, b) => b.price - a.price)
        break
      case 'rating':
        sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0))
        break
      default:
        // newest (default order)
        break
    }
    
    setFilteredProducts(sorted)
  }

  return (
    <main className="w-full">
      {/* Hero Section */}
      <section className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-12 md:py-16">
          <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4 text-balance">
            {title}
          </h1>
          {description && (
            <p className="text-muted-foreground text-lg max-w-2xl text-pretty">
              {description}
            </p>
          )}
        </div>
      </section>

      {/* Sorting Controls */}
      <section className="bg-background border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-4 md:py-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <p className="text-sm text-muted-foreground">
              Showing {filteredProducts.length} results
            </p>
            
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Sort by:</span>
              <div className="flex gap-2">
                {['newest', 'price-low', 'price-high', 'rating'].map((option) => (
                  <Button
                    key={option}
                    variant={sortBy === option ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleSort(option as typeof sortBy)}
                  >
                    {option === 'newest' && 'Newest'}
                    {option === 'price-low' && 'Price: Low to High'}
                    {option === 'price-high' && 'Price: High to Low'}
                    {option === 'rating' && 'Top Rated'}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="bg-background">
        <div className="max-w-7xl mx-auto px-4 py-12 md:py-16">
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground text-lg mb-4">No products found</p>
              <Button variant="outline">Browse All</Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  category={category}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
\`\`\`

### Usage in Page File

\`\`\`tsx
// app/shop/men/page.tsx
import { fetchProductsByCategory } from '@/lib/sanity-queries'
import { ProductCategoryPage } from '@/components/product-category-page'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Men\'s Collection - Lagorithreads',
  description: 'Explore our sustainable men\'s fashion collection.',
}

export default async function MenPage() {
  const products = await fetchProductsByCategory('men')

  return (
    <ProductCategoryPage
      products={products}
      category="men"
      title="Men's Collection"
      description="Timeless sustainable fashion for the modern man."
    />
  )
}
\`\`\`

### Pattern Characteristics
- ✅ Server fetches data (async)
- ✅ Client component handles UI interactions
- ✅ Reusable across multiple categories
- ✅ Responsive grid layout
- ✅ Empty state handling
- ✅ Type-safe with TypeScript
- ✅ SEO metadata

---

## 4. Form Component Pattern

Forms with validation, error handling, and accessibility.

### Example: CheckoutForm

\`\`\`tsx
// components/checkout-form.tsx
'use client'

import { useState } from 'react'
import { useForm, type SubmitHandler } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface CheckoutFormData {
  firstName: string
  lastName: string
  email: string
  phone: string
  address: string
  city: string
  state: string
  postalCode: string
}

interface CheckoutFormProps {
  onSubmit: (data: CheckoutFormData) => Promise<void>
  isLoading?: boolean
}

/**
 * CheckoutForm - Multi-step checkout form
 * Validates all required fields and handles submission.
 */
export function CheckoutForm({ onSubmit, isLoading = false }: CheckoutFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    mode: 'onBlur',
  })

  const handleFormSubmit: SubmitHandler<CheckoutFormData> = async (data) => {
    try {
      await onSubmit(data)
    } catch (error) {
      console.error('[CheckoutForm] Submission error:', error)
    }
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="flex flex-col gap-6">
      {/* Name Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="firstName" className="font-medium text-sm">
            First Name <span className="text-destructive">*</span>
          </label>
          <Input
            id="firstName"
            {...register('firstName', { required: 'First name is required' })}
            aria-invalid={errors.firstName ? 'true' : 'false'}
            aria-describedby={errors.firstName ? 'firstName-error' : undefined}
            placeholder="John"
          />
          {errors.firstName && (
            <span id="firstName-error" className="text-destructive text-sm">
              {errors.firstName.message}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="lastName" className="font-medium text-sm">
            Last Name <span className="text-destructive">*</span>
          </label>
          <Input
            id="lastName"
            {...register('lastName', { required: 'Last name is required' })}
            aria-invalid={errors.lastName ? 'true' : 'false'}
            aria-describedby={errors.lastName ? 'lastName-error' : undefined}
            placeholder="Doe"
          />
          {errors.lastName && (
            <span id="lastName-error" className="text-destructive text-sm">
              {errors.lastName.message}
            </span>
          )}
        </div>
      </div>

      {/* Contact Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="font-medium text-sm">
            Email <span className="text-destructive">*</span>
          </label>
          <Input
            id="email"
            type="email"
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address',
              },
            })}
            aria-invalid={errors.email ? 'true' : 'false'}
            aria-describedby={errors.email ? 'email-error' : undefined}
            placeholder="john@example.com"
          />
          {errors.email && (
            <span id="email-error" className="text-destructive text-sm">
              {errors.email.message}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="phone" className="font-medium text-sm">
            Phone <span className="text-destructive">*</span>
          </label>
          <Input
            id="phone"
            type="tel"
            {...register('phone', {
              required: 'Phone is required',
              pattern: {
                value: /^[0-9+\-\s()]*$/,
                message: 'Invalid phone number',
              },
            })}
            aria-invalid={errors.phone ? 'true' : 'false'}
            aria-describedby={errors.phone ? 'phone-error' : undefined}
            placeholder="+91 98765 43210"
          />
          {errors.phone && (
            <span id="phone-error" className="text-destructive text-sm">
              {errors.phone.message}
            </span>
          )}
        </div>
      </div>

      {/* Address Section */}
      <div className="flex flex-col gap-2">
        <label htmlFor="address" className="font-medium text-sm">
          Address <span className="text-destructive">*</span>
        </label>
        <Input
          id="address"
          {...register('address', { required: 'Address is required' })}
          aria-invalid={errors.address ? 'true' : 'false'}
          aria-describedby={errors.address ? 'address-error' : undefined}
          placeholder="123 Main Street"
        />
        {errors.address && (
          <span id="address-error" className="text-destructive text-sm">
            {errors.address.message}
          </span>
        )}
      </div>

      {/* City, State, Postal Code */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="city" className="font-medium text-sm">
            City <span className="text-destructive">*</span>
          </label>
          <Input
            id="city"
            {...register('city', { required: 'City is required' })}
            aria-invalid={errors.city ? 'true' : 'false'}
            aria-describedby={errors.city ? 'city-error' : undefined}
            placeholder="Mumbai"
          />
          {errors.city && (
            <span id="city-error" className="text-destructive text-sm">
              {errors.city.message}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="state" className="font-medium text-sm">
            State <span className="text-destructive">*</span>
          </label>
          <Input
            id="state"
            {...register('state', { required: 'State is required' })}
            aria-invalid={errors.state ? 'true' : 'false'}
            aria-describedby={errors.state ? 'state-error' : undefined}
            placeholder="Maharashtra"
          />
          {errors.state && (
            <span id="state-error" className="text-destructive text-sm">
              {errors.state.message}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="postalCode" className="font-medium text-sm">
            Postal Code <span className="text-destructive">*</span>
          </label>
          <Input
            id="postalCode"
            {...register('postalCode', {
              required: 'Postal code is required',
              pattern: {
                value: /^[0-9]{6}$/,
                message: 'Must be 6 digits',
              },
            })}
            aria-invalid={errors.postalCode ? 'true' : 'false'}
            aria-describedby={errors.postalCode ? 'postalCode-error' : undefined}
            placeholder="400001"
          />
          {errors.postalCode && (
            <span id="postalCode-error" className="text-destructive text-sm">
              {errors.postalCode.message}
            </span>
          )}
        </div>
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        size="lg"
        disabled={isLoading}
        className="w-full md:w-auto"
      >
        {isLoading ? 'Processing...' : 'Continue to Payment'}
      </Button>
    </form>
  )
}
\`\`\`

### Pattern Characteristics
- ✅ Uses react-hook-form for efficient validation
- ✅ Proper error messages with aria-describedby
- ✅ Semantic labels linked to inputs
- ✅ Async/await for form submission
- ✅ Disabled state during submission
- ✅ Responsive layout
- ✅ WCAG 2.1 AA compliant

---

## 5. Card Component Pattern

Reusable card for displaying content (products, testimonials, etc.).

\`\`\`tsx
// Usage of the built-in card component
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative aspect-square overflow-hidden bg-muted">
        <img
          src={product.image.asset.url}
          alt={product.name}
          className="w-full h-full object-cover hover:scale-105 transition-transform"
        />
        {product.onSale && (
          <div className="absolute top-4 right-4 bg-destructive text-destructive-foreground px-3 py-1 rounded-full text-xs font-semibold">
            Sale
          </div>
        )}
      </div>

      <CardHeader className="pb-3">
        <CardTitle className="text-base line-clamp-2">{product.name}</CardTitle>
        <CardDescription className="text-xs">
          {product.category}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <p className="text-lg font-semibold">
            ₹{(product.price / 100).toFixed(2)}
          </p>
          <div className="flex items-center gap-1 text-xs">
            <span>★</span>
            <span>{product.rating?.toFixed(1) || 'N/A'}</span>
          </div>
        </div>

        <Button className="w-full" size="sm">
          View Details
        </Button>
      </CardContent>
    </Card>
  )
}
\`\`\`

---

## 6. Button Group Pattern

Multiple buttons with proper styling and spacing.

\`\`\`tsx
<div className="flex gap-3 flex-wrap">
  <Button variant="default" size="lg">
    Primary Action
  </Button>

  <Button variant="outline" size="lg">
    Secondary Action
  </Button>

  <Button variant="ghost" size="lg">
    Optional Action
  </Button>
</div>
\`\`\`

---

## 7. Modal Component Pattern

Dialog/modal for important interactions.

\`\`\`tsx
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'

export function ConfirmDialog({ isOpen, onClose, onConfirm, title, description }: Props) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="flex gap-3 justify-end pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={onConfirm}>
            Confirm
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
\`\`\`

---

## 8. Common Anti-Patterns to Avoid

### ❌ DON'T: Hardcode Colors
\`\`\`tsx
❌ BAD:
<div style={{ color: '#2d6a4f', backgroundColor: '#f0f5f3' }}>

✅ GOOD:
<div className="text-primary bg-card">
\`\`\`

### ❌ DON'T: Inline Styles for Spacing
\`\`\`tsx
❌ BAD:
<div style={{ marginBottom: '16px', paddingLeft: '24px' }}>

✅ GOOD:
<div className="mb-4 pl-6">
\`\`\`

### ❌ DON'T: Create Component Without Props
\`\`\`tsx
❌ BAD:
export function BuyButton() {
  return <button>Buy Now</button>
}

✅ GOOD:
export function BuyButton({ onClick, isLoading }: BuyButtonProps) {
  return <button onClick={onClick} disabled={isLoading}>
    {isLoading ? 'Processing...' : 'Buy Now'}
  </button>
}
\`\`\`

### ❌ DON'T: Skip Error Handling
\`\`\`tsx
❌ BAD:
const response = await fetch(url)
const data = await response.json()
setState(data)

✅ GOOD:
try {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Request failed')
  const data = await response.json()
  setState(data)
} catch (error) {
  console.error('[Component] Error:', error)
  setError('Something went wrong')
}
\`\`\`

### ❌ DON'T: Duplicate Components
\`\`\`tsx
❌ BAD:
ClientMenPage.tsx (200 lines)
ClientWomenPage.tsx (200 lines - 95% identical)

✅ GOOD:
ProductCategoryPage.tsx (100 lines - reusable)
\`\`\`

### ❌ DON'T: Use divs for buttons
\`\`\`tsx
❌ BAD:
<div onClick={handleClick} role="button">Click me</div>

✅ GOOD:
<button onClick={handleClick}>Click me</button>
\`\`\`

---

## Reference

- Refer to `/DESIGN_SYSTEM.md` for all design specifications
- Refer to existing components in `/components` for examples
- Use TypeScript for all components
- Keep components small and focused (single responsibility)
- Test components for accessibility before shipping

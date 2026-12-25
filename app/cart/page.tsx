'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useCart } from '@/contexts/cart-context'
import { Button } from '@/components/ui/button'
import { CheckoutButton } from '@/components/checkout-button'
import { ArrowLeft, Trash2, Plus, Minus } from 'lucide-react'
import { getOptimizedImageUrl } from '@/lib/image-utils'

export default function CartPage() {
  const router = useRouter()
  const { items, removeFromCart, updateQuantity, totalPrice, clearCart, clearSavedCart } = useCart()

  const handleClearCart = async () => {
    try {
      // Clear saved cart from Supabase
      await clearSavedCart()
    } catch (error) {
      console.error('[v0] Error clearing saved cart:', error)
    }
    
    // Clear local cart
    clearCart()
    router.push('/')
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background pt-20 pb-12">
        <div className="container mx-auto px-4 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Shopping
          </Link>

          <div className="py-12">
            <h1 className="text-4xl font-serif mb-4">Your Cart is Empty</h1>
            <p className="text-muted-foreground mb-8">
              Start shopping to add items to your cart
            </p>
            <Link href="/shop/women">
              <Button size="lg">Shop Now</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pt-20 pb-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>
          <h1 className="text-4xl font-serif">Shopping Cart</h1>
        </div>

        {/* Cart Items */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items List */}
          <div className="lg:col-span-2">
            <div className="bg-card border border-border rounded-lg overflow-hidden">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row gap-4 p-6 border-b border-border last:border-b-0"
                >
                  {/* Product Image */}
                  <Link
                    href={`/shop/${item.gender || 'women'}/${item.slug || item.productId}`}
                    className="relative w-20 h-20 flex-shrink-0 rounded overflow-hidden hover:opacity-80 transition-opacity"
                  >
                    {item.image ? (
                      <Image
                        src={getOptimizedImageUrl(item.image, undefined, 80, 80)}
                        alt={item.productName}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-muted rounded flex items-center justify-center">
                        <span className="text-xs text-muted-foreground">No image</span>
                      </div>
                    )}
                  </Link>

                  {/* Product Details and Controls Container */}
                  <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-start gap-4">
                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/shop/${item.gender || 'women'}/${item.slug || item.productId}`}
                        className="font-medium text-foreground hover:text-primary mb-1 block break-words transition-colors"
                      >
                        {item.productName}
                      </Link>
                      <p className="text-sm text-muted-foreground mb-2">
                        Size: <span className="font-medium">{item.size}</span> | Color:{' '}
                        <span className="font-medium">{item.color}</span>
                      </p>
                      <p className="text-sm font-semibold">
                        ₹{item.price.toLocaleString('en-IN')} each
                      </p>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex flex-col items-start sm:items-end gap-3">
                      <div className="flex items-center gap-2 border border-border rounded bg-secondary">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1 hover:bg-background rounded transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-8 text-center font-semibold text-sm">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1 hover:bg-background rounded transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="text-sm font-semibold mb-2">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </p>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="p-1.5 hover:bg-destructive/10 rounded text-destructive transition-colors"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-card border border-border rounded-lg p-6 sticky top-24">
              <h2 className="text-lg font-semibold mb-6">Order Summary</h2>

              {/* Summary Items */}
              <div className="space-y-3 mb-6 pb-6 border-b border-border">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">₹{totalPrice.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-medium">Free</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax</span>
                  <span className="font-medium">Calculated at checkout</span>
                </div>
              </div>

              {/* Total */}
              <div className="flex justify-between mb-6">
                <span className="font-semibold text-lg">Total</span>
                <span className="font-semibold text-lg">
                  ₹{totalPrice.toLocaleString('en-IN')}
                </span>
              </div>

              {/* Checkout Button */}
              <CheckoutButton disabled={items.length === 0} className="mb-3" />

              {/* Continue Shopping */}
              <Link href="/shop/women" className="block">
                <Button variant="outline" size="lg" className="w-full mb-3">
                  Continue Shopping
                </Button>
              </Link>

              {/* Clear Cart */}
              <button
                onClick={handleClearCart}
                className="w-full text-sm text-destructive hover:text-destructive/80 transition-colors py-2"
              >
                Clear Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

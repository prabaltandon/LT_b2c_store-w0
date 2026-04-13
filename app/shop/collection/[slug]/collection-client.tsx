'use client'

import Link from 'next/link'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { ProductGrid } from '@/components/ProductFilters/ProductGrid'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import type { Collection } from '@/lib/cms/types'

interface CollectionClientProps {
  collection: Collection
}

export default function CollectionClient({ collection }: CollectionClientProps) {
  const products = collection.products || []

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-12 md:py-16">
        {/* Back Button */}
        <Link href="/" className="inline-flex items-center gap-2 text-sm mb-8 hover:text-muted-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>

        {/* Collection Header */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-serif mb-4">{collection.title}</h1>
          {collection.description && <p className="text-lg text-muted-foreground">{collection.description}</p>}
        </div>

        {/* Products Section */}
        {products && products.length > 0 ? (
          <>
            <p className="text-sm text-muted-foreground mb-8">{products.length} items</p>
            <ProductGrid products={products} />
          </>
        ) : (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-6">No products in this collection yet.</p>
            <Link href="/">
              <Button variant="outline" className="rounded-full bg-transparent">
                Continue Shopping
              </Button>
            </Link>
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}

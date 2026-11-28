'use client'

import { ProductCategoryClient } from '@/components/product-category-client'

export default function KidsClientPage() {
  return (
    <div className="min-h-screen bg-background">
      <ProductCategoryClient category="kids" title="All Products" breadcrumbLabel="Kids" />
    </div>
  )
}

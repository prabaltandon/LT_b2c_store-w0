'use client'

import { ProductCategoryClient } from '@/components/product-category-client'

export default function WomenClient() {
  return (
    <div className="min-h-screen bg-background">
      <ProductCategoryClient category="women" title="All Products" breadcrumbLabel="Women" />
    </div>
  )
}

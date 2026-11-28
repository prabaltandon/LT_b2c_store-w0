'use client'

import { ProductCategoryClient } from '@/components/product-category-client'

export default function ClientMenPage() {
  return (
    <div className="min-h-screen bg-background">
      <ProductCategoryClient category="men" title="All Products" breadcrumbLabel="Men" />
    </div>
  )
}

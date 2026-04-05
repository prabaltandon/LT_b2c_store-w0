'use client'

import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { ProductCategoryClient } from '@/components/product-category-client'

export default function ClientMenPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <ProductCategoryClient category="men" title="All Products" breadcrumbLabel="Men" />
      <Footer />
    </div>
  )
}

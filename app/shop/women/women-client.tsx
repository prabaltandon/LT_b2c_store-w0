'use client'

import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { ProductCategoryClient } from '@/components/product-category-client'

export default function WomenClient() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <ProductCategoryClient category="women" title="All Products" breadcrumbLabel="Women" />
      <Footer />
    </div>
  )
}

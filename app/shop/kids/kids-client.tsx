'use client'

import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { ProductCategoryClient } from '@/components/product-category-client'

export default function KidsClientPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <ProductCategoryClient category="kids" title="All Products" breadcrumbLabel="Kids" />
      <Footer />
    </div>
  )
}

'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ChevronDown, SlidersHorizontal } from 'lucide-react'
import { useProductFilters } from '@/hooks/useProductFilters'
import { DesktopFilterSidebar } from '@/components/ProductFilters/DesktopFilterSidebar'
import { MobileFilterDrawer } from '@/components/ProductFilters/MobileFilterDrawer'
import { ProductGrid } from '@/components/ProductFilters/ProductGrid'

export interface ProductCategoryClientProps {
  category: 'men' | 'women' | 'kids' | 'new' | 'featured'
  title: string
  breadcrumbLabel: string
}

/**
 * ProductCategoryClient - Reusable client component for product category pages
 * Handles filtering, sorting, and product display logic for all categories
 * 
 * @param category - Product category identifier
 * @param title - Page title displayed in header
 * @param breadcrumbLabel - Label for breadcrumb navigation
 */
export function ProductCategoryClient({
  category,
  title,
  breadcrumbLabel,
}: ProductCategoryClientProps) {
  const {
    products,
    mobileFiltersOpen,
    setMobileFiltersOpen,
    pendingCategories,
    categories,
    colors,
    pendingColors,
    toggleCategory,
    toggleColor,
    applyFilters,
    resetFilters,
  } = useProductFilters(category)

  return (
    <div className="min-h-screen bg-background">
      {/* Breadcrumb */}
      <div className="container mx-auto px-4 py-6 md:py-8">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-foreground transition-colors">
            Shop
          </Link>
          <span>/</span>
          <span className="text-foreground">{breadcrumbLabel}</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 pb-16 md:pb-24">
        <div className="flex items-center justify-between mb-8 md:mb-12">
          <div>
            <h2 className="text-2xl md:text-3xl font-serif mb-2">{title}</h2>
            <p className="text-sm text-muted-foreground">{products.length} items</p>
          </div>
          <div className="flex items-center gap-4">
            {/* Mobile Filter Toggle */}
            <Button
              variant="outline"
              size="sm"
              className="lg:hidden bg-transparent"
              onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            >
              <SlidersHorizontal className="w-4 h-4 mr-2" />
              Filters
            </Button>
            {/* Sort Dropdown */}
            <Button variant="outline" size="sm" className="hidden sm:flex items-center gap-2 bg-transparent">
              Sort by
              <ChevronDown className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-[240px_1fr] xl:grid-cols-[280px_1fr] gap-8 lg:gap-12">
          <DesktopFilterSidebar
            categories={categories}
            colors={colors}
            selectedCategories={pendingCategories}
            selectedColors={pendingColors}
            onCategoryToggle={toggleCategory}
            onColorToggle={toggleColor}
            onApplyFilters={applyFilters}
            onClearFilters={resetFilters}
          />

          <MobileFilterDrawer
            isOpen={mobileFiltersOpen}
            onClose={() => setMobileFiltersOpen(false)}
            categories={categories}
            colors={colors}
            selectedCategories={pendingCategories}
            selectedColors={pendingColors}
            onCategoryToggle={toggleCategory}
            onColorToggle={toggleColor}
            onApplyFilters={applyFilters}
            onClearFilters={resetFilters}
          />

          <ProductGrid products={products} gender={category} />
        </div>
      </div>
    </div>
  )
}

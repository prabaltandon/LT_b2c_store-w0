"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Navbar } from "@/components/navbar"
import { ProductCard } from "@/components/product-card"
import { Button } from "@/components/ui/button"
import { ChevronDown, SlidersHorizontal, X } from "lucide-react"

export default function WomenClient() {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [selectedSizes, setSelectedSizes] = useState<string[]>([])

  const categories = ["Tops", "Dresses", "Bottoms", "Outerwear", "Knitwear", "Accessories"]
  const sizes = ["XS", "S", "M", "L", "XL"]
  const colors = ["Black", "White", "Beige", "Navy", "Olive"]

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category],
    )
  }

  const toggleSize = (size: string) => {
    setSelectedSizes((prev) => (prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]))
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-[50vh] md:h-[60vh] lg:h-[70vh] overflow-hidden mt-16">
        <Image
          src="/minimalist-fashion-editorial-woman.jpg"
          alt="Women's Collection"
          fill
          className="object-cover brightness-90"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-end pb-12 md:pb-20 lg:pb-24">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif text-white mb-4 text-balance">
              Women's Collection
            </h1>
            <p className="text-lg md:text-xl text-white/80 max-w-xl text-pretty">
              Timeless pieces crafted with sustainable materials and designed for the modern woman.
            </p>
          </div>
        </div>
      </section>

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
          <span className="text-foreground">Women</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 pb-16 md:pb-24">
        <div className="flex items-center justify-between mb-8 md:mb-12">
          <div>
            <h2 className="text-2xl md:text-3xl font-serif mb-2">All Products</h2>
            <p className="text-sm text-muted-foreground">148 items</p>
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
          {/* Desktop Filters Sidebar */}
          <aside className="hidden lg:block space-y-8 sticky top-24 self-start">
            {/* Categories */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase tracking-wider">Category</h3>
              <div className="space-y-3">
                {categories.map((category) => (
                  <label key={category} className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(category)}
                      onChange={() => toggleCategory(category)}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-offset-0"
                    />
                    <span className="text-sm group-hover:text-foreground transition-colors">{category}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Sizes */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase tracking-wider">Size</h3>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => toggleSize(size)}
                    className={`px-4 py-2 text-sm rounded-full border transition-colors ${
                      selectedSizes.includes(size)
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-border hover:border-foreground"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Colors */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase tracking-wider">Color</h3>
              <div className="space-y-3">
                {colors.map((color) => (
                  <label key={color} className="flex items-center gap-3 cursor-pointer group">
                    <div
                      className="w-6 h-6 rounded-full border-2 border-border"
                      style={{
                        backgroundColor:
                          color === "Black"
                            ? "#000"
                            : color === "White"
                              ? "#fff"
                              : color === "Beige"
                                ? "#E8DCC4"
                                : color === "Navy"
                                  ? "#1E3A5F"
                                  : "#556B2F",
                      }}
                    />
                    <span className="text-sm group-hover:text-foreground transition-colors">{color}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase tracking-wider">Price</h3>
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-offset-0"
                  />
                  <span className="text-sm group-hover:text-foreground transition-colors">Under $50</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-offset-0"
                  />
                  <span className="text-sm group-hover:text-foreground transition-colors">$50 - $100</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-offset-0"
                  />
                  <span className="text-sm group-hover:text-foreground transition-colors">$100 - $150</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-offset-0"
                  />
                  <span className="text-sm group-hover:text-foreground transition-colors">Over $150</span>
                </label>
              </div>
            </div>
          </aside>

          {/* Mobile Filters */}
          {mobileFiltersOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div className="absolute inset-0 bg-black/50" onClick={() => setMobileFiltersOpen(false)} />
              <div className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-background shadow-xl overflow-y-auto">
                <div className="sticky top-0 bg-background border-b border-border px-4 py-4 flex items-center justify-between">
                  <h2 className="text-lg font-medium">Filters</h2>
                  <button onClick={() => setMobileFiltersOpen(false)} className="p-2">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-4 space-y-8">
                  {/* Categories */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium uppercase tracking-wider">Category</h3>
                    <div className="space-y-3">
                      {categories.map((category) => (
                        <label key={category} className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedCategories.includes(category)}
                            onChange={() => toggleCategory(category)}
                            className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                          />
                          <span className="text-sm">{category}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Sizes */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium uppercase tracking-wider">Size</h3>
                    <div className="flex flex-wrap gap-2">
                      {sizes.map((size) => (
                        <button
                          key={size}
                          onClick={() => toggleSize(size)}
                          className={`px-4 py-2 text-sm rounded-full border transition-colors ${
                            selectedSizes.includes(size)
                              ? "bg-primary text-primary-foreground border-primary"
                              : "border-border"
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Colors */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium uppercase tracking-wider">Color</h3>
                    <div className="space-y-3">
                      {colors.map((color) => (
                        <label key={color} className="flex items-center gap-3 cursor-pointer">
                          <div
                            className="w-6 h-6 rounded-full border-2 border-border"
                            style={{
                              backgroundColor:
                                color === "Black"
                                  ? "#000"
                                  : color === "White"
                                    ? "#fff"
                                    : color === "Beige"
                                      ? "#E8DCC4"
                                      : color === "Navy"
                                        ? "#1E3A5F"
                                        : "#556B2F",
                            }}
                          />
                          <span className="text-sm">{color}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="sticky bottom-0 bg-background border-t border-border p-4">
                  <Button className="w-full" onClick={() => setMobileFiltersOpen(false)}>
                    Apply Filters
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Product Grid */}
          <div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 md:gap-x-6 gap-y-10 md:gap-y-12">
              <ProductCard
                name="Organic Cotton Tee"
                price="$45"
                category="Essentials"
                image="/plain-white-organic-tee-woman.jpg"
              />
              <ProductCard
                name="Linen Midi Dress"
                price="$125"
                category="Dresses"
                image="/minimalist-fashion-editorial-woman.jpg"
              />
              <ProductCard
                name="Recycled Linen Pant"
                price="$95"
                category="Bottoms"
                image="/beige-linen-trousers.jpg"
              />
              <ProductCard
                name="Merino Wool Sweater"
                price="$135"
                category="Knitwear"
                image="/charcoal-wool-sweater-man.jpg"
              />
              <ProductCard
                name="Canvas Tote Bag"
                price="$35"
                category="Accessories"
                image="/minimalist-canvas-bag.jpg"
              />
              <ProductCard
                name="Summer Linen Shirt"
                price="$85"
                category="Tops"
                image="/summer-collection-editorial-woman.jpg"
              />
              <ProductCard
                name="Organic Cotton Tee"
                price="$45"
                category="Essentials"
                image="/plain-white-organic-tee-woman.jpg"
              />
              <ProductCard
                name="Linen Midi Dress"
                price="$125"
                category="Dresses"
                image="/minimalist-fashion-editorial-woman.jpg"
              />
              <ProductCard
                name="Recycled Linen Pant"
                price="$95"
                category="Bottoms"
                image="/beige-linen-trousers.jpg"
              />
              <ProductCard
                name="Merino Wool Sweater"
                price="$135"
                category="Knitwear"
                image="/charcoal-wool-sweater-man.jpg"
              />
              <ProductCard
                name="Canvas Tote Bag"
                price="$35"
                category="Accessories"
                image="/minimalist-canvas-bag.jpg"
              />
              <ProductCard
                name="Summer Linen Shirt"
                price="$85"
                category="Tops"
                image="/summer-collection-editorial-woman.jpg"
              />
            </div>

            {/* Load More */}
            <div className="mt-12 md:mt-16 text-center">
              <Button variant="outline" size="lg" className="rounded-full px-8 bg-transparent">
                Load More Products
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

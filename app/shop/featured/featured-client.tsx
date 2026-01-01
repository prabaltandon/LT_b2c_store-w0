"use client"

import { ProductCard } from "@/components/product-card"
import { Navbar } from "@/components/navbar"
import type { SanityProduct } from "@/lib/sanity-queries"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ChevronRight } from "lucide-react"

interface FeaturedProductsPageProps {
  products: SanityProduct[]
}

export default function FeaturedProductsPage({ products }: FeaturedProductsPageProps) {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 pt-24 pb-16">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-8 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground transition-colors">
            Home
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-foreground">Featured Products</span>
        </div>

        {/* Header */}
        <div className="mb-12 md:mb-16">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif mb-4">Featured Products</h1>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Explore our curated selection of handpicked products from across all collections. These are our most
            sought-after pieces that embody our commitment to quality, sustainability, and timeless design.
          </p>
        </div>

        {/* Products Grid */}
        {products.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                name={product.name}
                price={product.price}
                category={product.category}
                image={product.image}
                sanityImage={product.image}
                fallbackImage={product.fallbackImage}
                slug={product.slug}
                gender={product.gender || "shop"}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <h2 className="text-2xl font-serif mb-4">No Featured Products Yet</h2>
            <p className="text-muted-foreground mb-8">Check back soon for our curated selection.</p>
            <Link href="/shop/women">
              <Button className="rounded-full">Shop Now</Button>
            </Link>
          </div>
        )}
      </main>
    </div>
  )
}

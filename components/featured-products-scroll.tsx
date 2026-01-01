"use client"

import type { SanityProduct } from "@/lib/sanity-queries"
import { ProductCard } from "./product-card"
import { Button } from "./ui/button"
import Link from "next/link"
import { useRef, useState, useEffect } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface FeaturedProductsScrollProps {
  products: SanityProduct[]
}

export function FeaturedProductsScroll({ products }: FeaturedProductsScrollProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)

  const checkScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current
      setCanScrollLeft(scrollLeft > 0)
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10)
    }
  }

  useEffect(() => {
    checkScroll()
    window.addEventListener("resize", checkScroll)
    return () => window.removeEventListener("resize", checkScroll)
  }, [])

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = 300
      scrollContainerRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      })
      setTimeout(checkScroll, 300)
    }
  }

  if (!products || products.length === 0) {
    return null
  }

  return (
    <section className="container mx-auto px-4 py-16 md:py-24">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 md:mb-12 gap-4">
        <div className="space-y-2">
          <h2 className="text-2xl md:text-3xl font-serif">Featured Products</h2>
          <p className="text-sm md:text-base text-muted-foreground">Handpicked selections from our collections.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/shop/featured">
            <Button variant="link" className="text-primary font-medium">
              View All
            </Button>
          </Link>
          <div className="flex gap-2">
            <button
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              className="p-2 rounded-full border border-border hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              className="p-2 rounded-full border border-border hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        onScroll={checkScroll}
        className="flex gap-6 overflow-x-auto pb-4 scroll-smooth"
        style={{ scrollBehavior: "smooth" }}
      >
        {products.map((product) => (
          <div key={product._id} className="flex-shrink-0 w-[250px] md:w-[280px]">
            <ProductCard
              name={product.name}
              price={product.price}
              category={product.category}
              image={product.image}
              sanityImage={product.image}
              fallbackImage={product.fallbackImage}
              slug={product.slug}
              gender={product.gender || "shop"}
            />
          </div>
        ))}
      </div>
    </section>
  )
}

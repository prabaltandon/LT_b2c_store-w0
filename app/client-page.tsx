"use client"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { useState, useEffect } from "react"
import { ContactModal } from "@/components/contact-modal"
import { FeaturedProductsScroll } from "@/components/featured-products-scroll"
import type { SanityProduct, SanityBrandSettings } from "@/lib/sanity-queries"
import { HeroCarousel } from "@/components/hero-carousel"
import { PortableText } from "@portabletext/react"

export default function ClientHomePage() {
  const [contactOpen, setContactOpen] = useState(false)
  const [featuredProducts, setFeaturedProducts] = useState<SanityProduct[]>([])
  const [brandSettings, setBrandSettings] = useState<SanityBrandSettings | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch("/api/products?featured=true")
        if (response.ok) {
          const result = await response.json()
          const products = result.products || result.data || []
          setFeaturedProducts(Array.isArray(products) ? products.slice(0, 8) : [])
        }
      } catch (error) {
        console.error("Error fetching featured products:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  useEffect(() => {
    async function fetchBrandSettings() {
      try {
        const response = await fetch("/api/brand-settings")
        if (response.ok) {
          const result = await response.json()
          setBrandSettings(result)
        }
      } catch (error) {
        console.error("Error fetching brand settings:", error)
      }
    }

    fetchBrandSettings()
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <HeroCarousel />

      {!loading && <FeaturedProductsScroll products={featuredProducts} />}

      {/* Philosophy Section */}
      <section className="bg-secondary py-16 md:py-24 overflow-hidden">
        <div className="container mx-auto px-4 grid md:grid-cols-2 gap-10 md:gap-16 items-center">
          <div className="space-y-6 md:space-y-8 order-2 md:order-1">
            <span className="text-xs uppercase tracking-[0.2em] font-medium text-muted-foreground">Our Philosophy</span>
            {brandSettings?.brandDescription ? (
              <div className="prose prose-invert max-w-none text-muted-foreground">
                <PortableText value={brandSettings.brandDescription} />
              </div>
            ) : (
              <>
                <h2 className="text-3xl md:text-6xl font-serif leading-tight">Materials that matter. Design that lasts.</h2>
                <div className="space-y-4 md:space-y-6 text-base md:text-lg text-muted-foreground">
                  <p>
                    We believe that the clothes we wear should be as kind to the planet as they are to our skin. That&apos;s
                    why we source only the finest natural and recycled materials.
                  </p>
                  <p>
                    From organic cotton to carbon-neutral wool, every fiber is selected for its quality, durability, and
                    environmental impact.
                  </p>
                </div>
              </>
            )}
            <Button
              variant="outline"
              className="w-full sm:w-auto rounded-full px-8 border-primary text-primary hover:bg-primary hover:text-white transition-all bg-transparent"
            >
              Our Journey
            </Button>
          </div>
          <div className="relative aspect-square order-1 md:order-2">
            <Image
              src="/sustainable-fashion-workshop.jpg"
              alt="Process"
              fill
              className="object-cover rounded-2xl grayscale hover:grayscale-0 transition-all duration-700"
            />
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
          <div className="relative aspect-[4/3] sm:aspect-[16/9] group overflow-hidden rounded-2xl cursor-pointer">
            <Image
              src="/summer-collection-editorial-woman.jpg"
              alt="Summer"
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
            <div className="absolute bottom-6 left-6 md:bottom-12 md:left-12 text-white">
              <h3 className="text-2xl md:text-4xl font-serif mb-3 md:mb-4">Summer Edit</h3>
              <Button variant="secondary" className="rounded-full h-10 md:h-12 px-6">
                Shop Now
              </Button>
            </div>
          </div>
          <div className="relative aspect-[4/3] sm:aspect-[16/9] group overflow-hidden rounded-2xl cursor-pointer">
            <Image
              src="/activewear-editorial-man.jpg"
              alt="Active"
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
            <div className="absolute bottom-6 left-6 md:bottom-12 md:left-12 text-white">
              <h3 className="text-2xl md:text-4xl font-serif mb-3 md:mb-4">The Active Series</h3>
              <Button variant="secondary" className="rounded-full h-10 md:h-12 px-6">
                Shop Now
              </Button>
            </div>
          </div>
        </div>
      </section>

      <ContactModal open={contactOpen} onOpenChange={setContactOpen} />
    </div>
  )
}

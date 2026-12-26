"use client"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { useState, useEffect } from "react"
import { ContactModal } from "@/components/contact-modal"
import { FeaturedProductsScroll } from "@/components/featured-products-scroll"
import type { Product, BrandSettings, Collection, HeroSlide } from "@/lib/db-queries"
import { HeroCarousel } from "@/components/hero-carousel"
import { PortableText } from "@portabletext/react"
import { hasHtmlTags, sanitizePortableText, sanitizeRichHtml } from "@/lib/sanitize-html"
import Link from "next/link"

interface ClientHomePageProps {
  heroSlides?: HeroSlide[]
}

export default function ClientHomePage({ heroSlides = [] }: ClientHomePageProps) {
  const [contactOpen, setContactOpen] = useState(false)
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])
  const [brandSettings, setBrandSettings] = useState<BrandSettings | null>(null)
  const [collections, setCollections] = useState<Collection[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchAllData() {
      try {
        // Parallel fetch all required data with error handling
        const results = await Promise.allSettled([
          fetch("/api/products?featured=true"),
          fetch("/api/brand-settings"),
          fetch("/api/collections"),
        ])

        // Process featured products
        if (results[0].status === 'fulfilled') {
          try {
            if (results[0].value.ok) {
              const result = await results[0].value.json()
              const products = result.products || result.data || []
              setFeaturedProducts(Array.isArray(products) ? products.slice(0, 8) : [])
            }
          } catch (error) {
            console.error("[v0] Error processing featured products:", error)
          }
        }

        // Process brand settings
        if (results[1].status === 'fulfilled') {
          try {
            if (results[1].value.ok) {
              const result = await results[1].value.json()
              setBrandSettings(result)
            }
          } catch (error) {
            console.error("[v0] Error processing brand settings:", error)
          }
        }

        // Process collections
        if (results[2].status === 'fulfilled') {
          try {
            if (results[2].value.ok) {
              const result = await results[2].value.json()
              setCollections(Array.isArray(result) ? result : [])
            }
          } catch (error) {
            console.error("[v0] Error processing collections:", error)
          }
        }
      } catch (error) {
        console.error("[v0] Error fetching homepage data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchAllData()
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <HeroCarousel slides={heroSlides} />

      {!loading && <FeaturedProductsScroll products={featuredProducts} />}

      {/* Philosophy Section */}
      <section className="bg-secondary py-8 md:py-12 overflow-hidden">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-serif mb-6 md:mb-8">Our Philosophy</h2>
          <div className="grid md:grid-cols-2 gap-6 md:gap-10 items-start">
            <div className="space-y-4 md:space-y-6 order-2 md:order-1">
              {brandSettings?.brandDescription ? (
                <div className="prose prose-invert max-w-none text-sm md:text-base text-muted-foreground">
                  {Array.isArray(brandSettings.brandDescription) ? (
                    <PortableText
                      value={sanitizePortableText(brandSettings.brandDescription)}
                    />
                  ) : typeof brandSettings.brandDescription === "string" ? (
                    hasHtmlTags(brandSettings.brandDescription) ? (
                      <div
                        className="space-y-2 leading-relaxed [&_p]:my-2 [&_strong]:font-semibold [&_a]:text-primary [&_a]:underline"
                        dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(brandSettings.brandDescription) }}
                      />
                    ) : (
                      <p className="whitespace-pre-line">{brandSettings.brandDescription}</p>
                    )
                  ) : null}
                </div>
              ) : null}
            </div>
            <div className="relative h-64 md:h-80 w-full order-1 md:order-2">
              {brandSettings?.philosophyImage?.asset?.url ? (
                <Image
                  src={brandSettings.philosophyImage.asset.url || "/placeholder.svg"}
                  alt="Our Philosophy"
                  fill
                  className="object-cover rounded-2xl grayscale hover:grayscale-0 transition-all duration-700"
                />
              ) : (
                <div className="w-full h-full bg-muted rounded-2xl flex items-center justify-center">
                  <p className="text-muted-foreground text-sm">Philosophy image not available</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 md:py-24">
        {collections.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
            {collections.map((collection) => {
              const imageUrl = collection.image?.asset?.url || collection.fallbackImage
              const slugUrl = collection.slug?.current || collection.slug
              return (
                <Link
                  key={collection._id}
                  href={`/shop/collection/${slugUrl}`}
                  className="relative aspect-[4/3] sm:aspect-[16/9] group overflow-hidden rounded-2xl cursor-pointer"
                >
                  {imageUrl && (
                    <Image
                      src={imageUrl || "/placeholder.svg"}
                      alt={collection.title || collection.name || "Collection"}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  )}
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
                  <div className="absolute bottom-6 left-6 md:bottom-12 md:left-12 text-white">
                    <h3 className="text-2xl md:text-4xl font-serif mb-3 md:mb-4">{collection.title}</h3>
                    <Button variant="secondary" className="rounded-full h-10 md:h-12 px-6">
                      Shop Now
                    </Button>
                  </div>
                </Link>
              )
            })}
          </div>
        ) : (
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
        )}
      </section>

      <ContactModal open={contactOpen} onOpenChange={setContactOpen} />
    </div>
  )
}

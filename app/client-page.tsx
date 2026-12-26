"use client"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { useState, useEffect } from "react"
import { ContactModal } from "@/components/contact-modal"
import { FeaturedProductsScroll } from "@/components/featured-products-scroll"
import type { Product, BrandSettings, Collection, HeroSlide } from "@/lib/db-queries"
import { HeroCarousel } from "@/components/hero-carousel"
import { hasHtmlTags, sanitizeRichHtml } from "@/lib/sanitize-html"
import Link from "next/link"

interface ClientHomePageProps {
  heroSlides?: HeroSlide[]
  brandSettings?: BrandSettings | null
}

export default function ClientHomePage({
  heroSlides = [],
  brandSettings = null,
}: ClientHomePageProps) {
  const [contactOpen, setContactOpen] = useState(false)
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])
  const [collections, setCollections] = useState<Collection[]>([])
  const [loading, setLoading] = useState(true)

  const brandName = brandSettings?.brand_name || "LagoRithreads"
  const brandDescription = brandSettings?.brand_description?.trim() || null
  const philosophyImageUrl = brandSettings?.philosophy_image_url || null
  const isPhilosophyGif = Boolean(
    philosophyImageUrl?.split("?")[0].toLowerCase().endsWith(".gif")
  )

  useEffect(() => {
    async function fetchAllData() {
      try {
        // Parallel fetch featured products and collections
        const results = await Promise.allSettled([
          fetch("/api/products?featured=true"),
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

        // Process collections
        if (results[1].status === 'fulfilled') {
          try {
            if (results[1].value.ok) {
              const result = await results[1].value.json()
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
      <section id="our-philosophy" className="bg-secondary py-8 md:py-12 overflow-hidden scroll-mt-20">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-serif mb-6 md:mb-8">Our Philosophy</h2>
          <div className={philosophyImageUrl ? "grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 lg:gap-12 items-center" : "max-w-3xl"}>
            <div className={philosophyImageUrl ? "space-y-4 md:space-y-6 order-2 md:order-1" : "space-y-4 md:space-y-6"}>
              {brandDescription ? (
                hasHtmlTags(brandDescription) ? (
                  <div
                    className="max-w-none text-sm md:text-base text-muted-foreground leading-relaxed space-y-3 [&_h1]:text-2xl [&_h1]:font-serif [&_h1]:text-foreground [&_h1]:mt-2 [&_h2]:text-xl [&_h2]:md:text-2xl [&_h2]:font-serif [&_h2]:text-foreground [&_h2]:mt-2 [&_h2]:mb-2 [&_h3]:text-lg [&_h3]:font-serif [&_h3]:text-foreground [&_h3]:mt-3 [&_p]:my-2.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1.5 [&_strong]:font-semibold [&_strong]:text-foreground [&_b]:font-semibold [&_b]:text-foreground [&_em]:italic [&_hr]:my-4 [&_hr]:border-border [&_a]:text-primary [&_a]:underline"
                    dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(brandDescription) }}
                  />
                ) : (
                  <p className="whitespace-pre-line text-sm md:text-base text-muted-foreground leading-relaxed">
                    {brandDescription}
                  </p>
                )
              ) : (
                <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                  Pioneering sustainable fashion through minimalist design and ethical craftsmanship.
                </p>
              )}
            </div>
            {philosophyImageUrl ? (
              <div className="relative w-full order-1 md:order-2 overflow-hidden rounded-2xl">
                <Image
                  src={philosophyImageUrl}
                  alt={`${brandName} philosophy`}
                  width={1024}
                  height={768}
                  sizes="(max-width: 767px) 100vw, 50vw"
                  loading="lazy"
                  unoptimized={isPhilosophyGif}
                  className="w-full h-auto max-h-[300px] sm:max-h-[380px] md:max-h-[420px] lg:max-h-[480px] xl:max-h-[560px] object-cover rounded-2xl transition-transform duration-500 hover:scale-[1.02]"
                />
              </div>
            ) : null}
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

"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import Image from "next/image"
import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { isSafeUrl } from "@/lib/sanitize-html"
import type { HeroSlide } from "@/lib/cms/types"

interface HeroCarouselProps {
  slides?: HeroSlide[]
}

const FALLBACK_SLIDE: HeroSlide = {
  id: "fallback-hero",
  title: "Timeless Sustainable Essentials",
  slug: "fallback-hero",
  description: "Crafted with organic materials and minimalist design.",
  image_url: null,
  fallback_image: "/carousel-1.jpg",
  cta_text: "Shop Now",
  cta_link: "/shop/featured",
  sort_order: 0,
}

const AUTOPLAY_INTERVAL_MS = 7000
const SWIPE_THRESHOLD_PX = 40

function SlideCtaButton({ text, link }: { text: string | null; link: string | null }) {
  const ctaText = text?.trim()
  const ctaLink = link?.trim()
  if (!ctaText || !ctaLink || !isSafeUrl(ctaLink)) {
    return null
  }

  const isInternal = ctaLink.startsWith("/") && !ctaLink.startsWith("//")

  if (isInternal) {
    return (
      <Button asChild size="lg" variant="secondary" className="rounded-full px-6 md:px-8">
        <Link href={ctaLink}>{ctaText}</Link>
      </Button>
    )
  }

  return (
    <Button asChild size="lg" variant="secondary" className="rounded-full px-6 md:px-8">
      <a href={ctaLink} target="_blank" rel="noopener noreferrer">
        {ctaText}
      </a>
    </Button>
  )
}

export function HeroCarousel({ slides = [] }: HeroCarouselProps) {
  const activeSlides = slides.length > 0 ? slides : [FALLBACK_SLIDE]
  const isMultiple = activeSlides.length > 1

  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const touchStartXRef = useRef<number | null>(null)

  useEffect(() => {
    setCurrentIndex((prev) => (prev >= activeSlides.length ? 0 : prev))
  }, [activeSlides.length])

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches)
    updatePreference()
    mediaQuery.addEventListener("change", updatePreference)
    return () => mediaQuery.removeEventListener("change", updatePreference)
  }, [])

  const goToPrevious = useCallback(() => {
    if (!isMultiple) return
    setCurrentIndex((prev) => (prev === 0 ? activeSlides.length - 1 : prev - 1))
  }, [isMultiple, activeSlides.length])

  const goToNext = useCallback(() => {
    if (!isMultiple) return
    setCurrentIndex((prev) => (prev === activeSlides.length - 1 ? 0 : prev + 1))
  }, [isMultiple, activeSlides.length])

  const goToSlide = (index: number) => {
    if (!isMultiple || index === currentIndex) return
    setCurrentIndex(index)
  }

  useEffect(() => {
    if (!isMultiple || isPaused || prefersReducedMotion) return

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev === activeSlides.length - 1 ? 0 : prev + 1))
    }, AUTOPLAY_INTERVAL_MS)

    return () => clearInterval(timer)
  }, [isMultiple, isPaused, prefersReducedMotion, activeSlides.length])

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isMultiple) return
    touchStartXRef.current = e.touches[0]?.clientX ?? null
  }

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isMultiple || touchStartXRef.current === null) return
    const endX = e.changedTouches[0]?.clientX
    if (typeof endX === "number") {
      const deltaX = endX - touchStartXRef.current
      if (deltaX > SWIPE_THRESHOLD_PX) {
        goToPrevious()
      } else if (deltaX < -SWIPE_THRESHOLD_PX) {
        goToNext()
      }
    }
    touchStartXRef.current = null
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (!isMultiple) return
    if (e.key === "ArrowLeft") {
      e.preventDefault()
      goToPrevious()
    } else if (e.key === "ArrowRight") {
      e.preventDefault()
      goToNext()
    }
  }

  return (
    <section
      className="relative w-full bg-background overflow-hidden pt-16"
      aria-roledescription={isMultiple ? "carousel" : undefined}
      aria-label="Featured Hero Highlights"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPaused(false)
        }
      }}
      onKeyDown={handleKeyDown}
    >
      <div
        className="relative w-full h-[300px] sm:h-[380px] md:h-[440px] lg:h-[520px] overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className={`flex h-full w-full ${
            prefersReducedMotion ? "transition-none" : "transition-transform duration-700 ease-out"
          }`}
          style={{ transform: `translate3d(-${currentIndex * 100}%, 0, 0)` }}
        >
          {activeSlides.map((slide, index) => {
            const src = slide.image_url || slide.fallback_image || null
            const isFirstSlide = index === 0
            const hasText = Boolean(slide.title?.trim() || slide.description?.trim())
            const hasCta = Boolean(slide.cta_text?.trim() && slide.cta_link?.trim())

            return (
              <div
                key={slide.id}
                className="relative h-full w-full shrink-0 basis-full"
                aria-hidden={isMultiple ? index !== currentIndex : undefined}
              >
                {src ? (
                  <Image
                    src={src}
                    alt={slide.title || `Hero slide ${index + 1}`}
                    fill
                    className="object-cover"
                    priority={isFirstSlide}
                    loading={isFirstSlide ? "eager" : "lazy"}
                    fetchPriority={isFirstSlide ? "high" : "auto"}
                    sizes="100vw"
                    quality={85}
                  />
                ) : (
                  <div
                    className="absolute inset-0 bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-900"
                    aria-hidden="true"
                  />
                )}

                <div
                  className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/15"
                  aria-hidden="true"
                />

                {(hasText || hasCta) && (
                  <div className="relative z-10 h-full container mx-auto px-6 md:px-14 flex items-end pb-10 md:pb-16">
                    <div className="max-w-xl text-white space-y-3 md:space-y-4">
                      {slide.title?.trim() &&
                        (isFirstSlide ? (
                          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif leading-tight">
                            {slide.title}
                          </h1>
                        ) : (
                          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif leading-tight">
                            {slide.title}
                          </h2>
                        ))}
                      {slide.description?.trim() && (
                        <p className="text-sm sm:text-base md:text-lg text-white/90 leading-relaxed">
                          {slide.description}
                        </p>
                      )}
                      {hasCta && (
                        <div className="pt-1">
                          <SlideCtaButton text={slide.cta_text} link={slide.cta_link} />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {isMultiple && (
          <>
            <button
              type="button"
              onClick={goToPrevious}
              className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-20 p-2 md:p-3 rounded-full bg-white/20 hover:bg-white/40 transition-colors backdrop-blur-sm group"
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-6 h-6 md:w-8 md:h-8 text-white group-hover:scale-110 transition-transform" />
            </button>

            <button
              type="button"
              onClick={goToNext}
              className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-20 p-2 md:p-3 rounded-full bg-white/20 hover:bg-white/40 transition-colors backdrop-blur-sm group"
              aria-label="Next slide"
            >
              <ChevronRight className="w-6 h-6 md:w-8 md:h-8 text-white group-hover:scale-110 transition-transform" />
            </button>

            <div className="absolute top-6 right-6 md:top-8 md:right-8 text-white bg-black/30 backdrop-blur-sm px-3 md:px-4 py-1.5 rounded-full text-sm font-medium z-20">
              {currentIndex + 1} / {activeSlides.length}
            </div>
          </>
        )}
      </div>

      {isMultiple && (
        <div className="flex justify-center items-center gap-3 md:gap-4 py-6 md:py-8 bg-background">
          {activeSlides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => goToSlide(index)}
              className={`transition-all duration-300 rounded-full cursor-pointer ${
                currentIndex === index
                  ? "w-3 h-3 md:w-4 md:h-4 bg-primary"
                  : "w-2 h-2 md:w-3 md:h-3 bg-muted-foreground/40 hover:bg-muted-foreground/60"
              }`}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={currentIndex === index ? "true" : undefined}
            />
          ))}
        </div>
      )}
    </section>
  )
}

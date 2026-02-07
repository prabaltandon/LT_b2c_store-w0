"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface CarouselItem {
  id: number
  image: string
  alt: string
}

interface HeroCarouselProps {
  items?: CarouselItem[]
}

const DEFAULT_ITEMS: CarouselItem[] = [
  { id: 1, image: "/carousel-1.jpg", alt: "Product 1" },
  { id: 2, image: "/carousel-2.jpg", alt: "Product 2" },
  { id: 3, image: "/carousel-3.jpg", alt: "Product 3" },
  { id: 4, image: "/carousel-4.jpg", alt: "Product 4" },
  { id: 5, image: "/carousel-5.jpg", alt: "Product 5" },
  { id: 6, image: "/carousel-6.jpg", alt: "Product 6" },
]

export function HeroCarousel({ items = DEFAULT_ITEMS }: HeroCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAutoplay, setIsAutoplay] = useState(true)
  const [direction, setDirection] = useState<"left" | "right">("right")
  const [isTransitioning, setIsTransitioning] = useState(false)

  const getTranslateX = (index: number) => {
    if (index === currentIndex) return 0
    if (direction === "right") {
      return index < currentIndex ? -100 : 100
    } else {
      return index < currentIndex ? 100 : -100
    }
  }

  const goToPrevious = () => {
    if (isTransitioning) return
    setIsTransitioning(true)
    setDirection("left")
    setCurrentIndex((prevIndex) => (prevIndex === 0 ? items.length - 1 : prevIndex - 1))
    setIsAutoplay(false)
    setTimeout(() => setIsTransitioning(false), 1200)
  }

  const goToNext = () => {
    if (isTransitioning) return
    setIsTransitioning(true)
    setDirection("right")
    setCurrentIndex((prevIndex) => (prevIndex === items.length - 1 ? 0 : prevIndex + 1))
    setIsAutoplay(false)
    setTimeout(() => setIsTransitioning(false), 1200)
  }

  const goToSlide = (index: number) => {
    if (isTransitioning || index === currentIndex) return
    setIsTransitioning(true)
    setDirection(index > currentIndex ? "right" : "left")
    setCurrentIndex(index)
    setIsAutoplay(false)
    setTimeout(() => setIsTransitioning(false), 1200)
  }

  useEffect(() => {
    if (!isAutoplay && isTransitioning === false && currentIndex !== undefined) {
      const autoplayResumeTimer = setTimeout(() => {
        setIsAutoplay(true)
      }, 2000)
      return () => clearTimeout(autoplayResumeTimer)
    }
  }, [isAutoplay, isTransitioning, currentIndex])

  useEffect(() => {
    if (!isAutoplay) return

    const timer = setTimeout(() => {
      setIsTransitioning(true)
      setDirection("right")
      setCurrentIndex((prevIndex) => (prevIndex === items.length - 1 ? 0 : prevIndex + 1))
      setTimeout(() => setIsTransitioning(false), 1200)
    }, 8000)

    return () => clearTimeout(timer)
  }, [isAutoplay, currentIndex, items.length])

  return (
    <section className="relative w-full bg-background overflow-hidden pt-16">
      {/* Main Carousel Container */}
      <div className="relative w-full h-[280px] sm:h-[350px] md:h-[420px] lg:h-[480px] flex items-center justify-center overflow-hidden">
        {/* Carousel Images - rendered all at once with transforms */}
        {items.map((item, index) => {
          const translateX = getTranslateX(index)
          const isActive = index === currentIndex

          return (
            <div
              key={item.id}
              className="absolute inset-0 w-full h-full transition-transform duration-1200 ease-out will-change-transform"
              style={{
                transform: `translateX(${translateX}%)`,
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
              }}
            >
              <Image
                src={item.image || "/placeholder.svg"}
                alt={item.alt}
                fill
                className="object-cover"
                priority={currentIndex === 0}
                quality={85}
              />
              {/* Dark Overlay */}
              <div className="absolute inset-0 bg-black/20" />
            </div>
          )
        })}

        {/* Left Chevron Button */}
        <button
          onClick={goToPrevious}
          disabled={isTransitioning}
          className="absolute left-4 md:left-8 z-20 p-2 md:p-3 rounded-full bg-white/20 hover:bg-white/40 transition-colors backdrop-blur-sm group disabled:opacity-50"
          aria-label="Previous slide"
        >
          <ChevronLeft className="w-6 h-6 md:w-8 md:h-8 text-white group-hover:scale-110 transition-transform" />
        </button>

        {/* Right Chevron Button */}
        <button
          onClick={goToNext}
          disabled={isTransitioning}
          className="absolute right-4 md:right-8 z-20 p-2 md:p-3 rounded-full bg-white/20 hover:bg-white/40 transition-colors backdrop-blur-sm group disabled:opacity-50"
          aria-label="Next slide"
        >
          <ChevronRight className="w-6 h-6 md:w-8 md:h-8 text-white group-hover:scale-110 transition-transform" />
        </button>

        {/* Product Counter */}
        <div className="absolute top-6 right-6 md:top-8 md:right-8 text-white bg-black/30 backdrop-blur-sm px-3 md:px-4 py-2 rounded-full text-sm font-medium z-30">
          {currentIndex + 1} / {items.length}
        </div>
      </div>

      {/* Position Indicators */}
      <div className="flex justify-center items-center gap-3 md:gap-4 py-8 md:py-12 bg-background">
        {items.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            disabled={isTransitioning}
            className={`transition-all duration-300 rounded-full cursor-pointer ${
              currentIndex === index
                ? "w-3 h-3 md:w-4 md:h-4 bg-primary"
                : "w-2 h-2 md:w-3 md:h-3 bg-muted-foreground/40 hover:bg-muted-foreground/60"
            } disabled:opacity-50`}
            aria-label={`Go to slide ${index + 1}`}
            aria-current={currentIndex === index}
          />
        ))}
      </div>
    </section>
  )
}

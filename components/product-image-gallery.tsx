"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Image from "next/image"
import { getOptimizedImageUrl } from "@/lib/image-utils"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import type { SanityImageSource } from "@sanity/image-url/lib/types/types"

interface ProductImageGalleryProps {
  images: SanityImageSource[]
  fallbackImage?: string
  productName: string
}

export function ProductImageGallery({ images, fallbackImage, productName }: ProductImageGalleryProps) {
  const [displayedCount, setDisplayedCount] = useState(4) // Initially show 2x2 grid (4 images)
  const [hasObserver, setHasObserver] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  const displayImages = images && images.length > 0 ? images : []
  const visibleImages = displayImages.slice(0, displayedCount)

  useEffect(() => {
    if (!displayImages || displayImages.length <= displayedCount) return

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && displayedCount < displayImages.length) {
        setDisplayedCount((prev) => Math.min(prev + 4, displayImages.length))
      }
    })

    const lastElement = document.getElementById("gallery-sentinel")
    if (lastElement) {
      observer.observe(lastElement)
      setHasObserver(true)
    }

    return () => {
      if (lastElement) {
        observer.unobserve(lastElement)
      }
    }
  }, [displayedCount, displayImages])

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = "unset"
    }

    return () => {
      document.body.style.overflow = "unset"
    }
  }, [isModalOpen])

  useEffect(() => {
    if (!isModalOpen) return

    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsModalOpen(false)
      }
    }

    document.addEventListener("keydown", handleEscapeKey)
    return () => document.removeEventListener("keydown", handleEscapeKey)
  }, [isModalOpen])

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentImageIndex((prev) => (prev === 0 ? displayImages.length - 1 : prev - 1))
  }

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentImageIndex((prev) => (prev === displayImages.length - 1 ? 0 : prev + 1))
  }

  const handleImageClick = (index: number) => {
    setCurrentImageIndex(index)
    setIsModalOpen(true)
  }

  const handleThumbnailClick = (e: React.MouseEvent, index: number) => {
    e.stopPropagation()
    setCurrentImageIndex(index)
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      setIsModalOpen(false)
    }
  }

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 md:gap-4">
          {visibleImages.map((image, index) => {
            const imageUrl = getOptimizedImageUrl(image, fallbackImage, 400, 500)
            return (
              <div
                key={index}
                className="relative aspect-[3/4] overflow-hidden bg-secondary rounded-lg cursor-pointer"
                onClick={() => handleImageClick(index)}
              >
                <Image
                  src={imageUrl || "/placeholder.svg"}
                  alt={`${productName} - Image ${index + 1}`}
                  fill
                  className="object-cover transition-transform duration-300 hover:scale-110"
                  loading={index < 2 ? "eager" : "lazy"}
                />
              </div>
            )
          })}
        </div>

        {/* Sentinel element for lazy loading trigger */}
        {displayedCount < displayImages.length && <div id="gallery-sentinel" className="h-1" />}
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 w-screen h-screen bg-black/80 backdrop-blur-sm z-modal-overlay overflow-hidden flex flex-col items-center justify-center pointer-events-auto md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[40vw] md:h-[80vh] md:rounded-lg"
          onClick={handleBackdropClick}
        >
          {/* Close button */}
          <button
            onClick={(e) => {
              e.stopPropagation()
              setIsModalOpen(false)
            }}
            className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 text-white p-2 rounded-md transition-colors z-[9999]"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>

          {/* Previous button */}
          <button
            onClick={handlePrevImage}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/10 p-2 rounded-full transition-colors z-[9998]"
            aria-label="Previous image"
          >
            <ChevronLeft size={32} />
          </button>

          {/* Main image display */}
          <div
            className="relative w-full h-full max-w-none flex items-center justify-center px-4 md:px-0 z-[9997]"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={
                getOptimizedImageUrl(displayImages[currentImageIndex], fallbackImage, 1200, 1400) || "/placeholder.svg"
              }
              alt={`${productName} - Image ${currentImageIndex + 1}`}
              fill
              className="object-contain"
            />
          </div>

          {/* Next button */}
          <button
            onClick={handleNextImage}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/10 p-2 rounded-full transition-colors z-[9998]"
            aria-label="Next image"
          >
            <ChevronRight size={32} />
          </button>

          {/* Bottom controls */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-6 flex flex-col gap-4 z-[9996]">
            <div className="text-white text-center text-sm">
              {currentImageIndex + 1} / {displayImages.length}
            </div>

            <div className="flex gap-2 justify-center overflow-x-auto px-2">
              {displayImages.map((image, index) => {
                const thumbUrl = getOptimizedImageUrl(image, fallbackImage, 80, 100)
                return (
                  <button
                    key={index}
                    onClick={(e) => handleThumbnailClick(e, index)}
                    className={`relative w-16 h-20 rounded-md overflow-hidden flex-shrink-0 transition-all ${
                      currentImageIndex === index ? "ring-2 ring-white opacity-100" : "opacity-60 hover:opacity-100"
                    }`}
                    aria-label={`View image ${index + 1}`}
                  >
                    <Image
                      src={thumbUrl || "/placeholder.svg"}
                      alt={`Thumbnail ${index + 1}`}
                      fill
                      className="object-cover"
                    />
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { getOptimizedImageUrl } from "@/lib/image-utils"
import type { SanityImageSource } from "@sanity/image-url/lib/types/types"

interface ProductImageGalleryProps {
  images: SanityImageSource[]
  fallbackImage?: string
  productName: string
}

export function ProductImageGallery({ images, fallbackImage, productName }: ProductImageGalleryProps) {
  const [displayedCount, setDisplayedCount] = useState(4) // Initially show 2x2 grid (4 images)
  const [hasObserver, setHasObserver] = useState(false)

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

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 md:gap-4">
        {visibleImages.map((image, index) => {
          const imageUrl = getOptimizedImageUrl(image, fallbackImage, 400, 500)
          return (
            <div key={index} className="relative aspect-[3/4] overflow-hidden bg-secondary rounded-lg">
              <Image
                src={imageUrl || "/placeholder.svg"}
                alt={`${productName} - Image ${index + 1}`}
                fill
                className="object-cover"
                loading={index < 2 ? "eager" : "lazy"}
              />
            </div>
          )
        })}
      </div>

      {/* Sentinel element for lazy loading trigger */}
      {displayedCount < displayImages.length && <div id="gallery-sentinel" className="h-1" />}
    </div>
  )
}

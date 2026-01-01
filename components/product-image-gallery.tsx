"use client"

import { useState } from "react"
import Image from "next/image"
import { getOptimizedImageUrl } from "@/lib/image-utils"
import type { SanityImageSource } from "@sanity/image-url/lib/types/types"

interface ProductImageGalleryProps {
  images: SanityImageSource[]
  fallbackImage?: string
  productName: string
}

export function ProductImageGallery({ images, fallbackImage, productName }: ProductImageGalleryProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)

  // Use gallery images if available, otherwise fall back to single image
  const displayImages = images && images.length > 0 ? images : []
  const selectedImage = displayImages[selectedImageIndex]
  const imageUrl = getOptimizedImageUrl(selectedImage, fallbackImage, 800, 1000)

  return (
    <div className="flex flex-col gap-4">
      {/* Main Image */}
      <div className="relative aspect-[3/4] overflow-hidden bg-secondary rounded-lg">
        <Image
          src={imageUrl || "/placeholder.svg"}
          alt={productName}
          fill
          className="object-cover"
          priority
          key={selectedImageIndex}
        />
      </div>

      {/* Thumbnail Gallery */}
      {displayImages.length > 1 && (
        <div className="flex gap-3 overflow-x-auto">
          {displayImages.map((image, index) => {
            const thumbUrl = getOptimizedImageUrl(image, fallbackImage, 100, 120)
            return (
              <button
                key={index}
                onClick={() => setSelectedImageIndex(index)}
                className={`relative w-20 h-24 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-colors ${
                  selectedImageIndex === index
                    ? "border-foreground"
                    : "border-transparent hover:border-muted-foreground"
                }`}
              >
                <Image
                  src={thumbUrl || "/placeholder.svg"}
                  alt={`${productName} - Image ${index + 1}`}
                  fill
                  className="object-cover"
                />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

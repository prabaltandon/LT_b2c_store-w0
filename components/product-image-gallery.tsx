"use client"

import type React from "react"
import { useState, useEffect, useMemo, useCallback } from "react"
import { createPortal } from "react-dom"
import Image from "next/image"
import { getOptimizedImageUrl, type ImageSource } from "@/lib/image-utils"
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react"

interface ProductImageGalleryProps {
  images: ImageSource[]
  fallbackImage?: string
  productName: string
}

export function ProductImageGallery({ images, fallbackImage, productName }: ProductImageGalleryProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [mounted, setMounted] = useState(false)

  const displayImages = useMemo(() => {
    const valid = (images || []).filter(Boolean)
    if (valid.length > 0) return valid
    return fallbackImage ? [fallbackImage] : []
  }, [images, fallbackImage])

  useEffect(() => {
    setMounted(true)
  }, [])

  // Reset active index if product/image list changes
  useEffect(() => {
    if (currentImageIndex >= displayImages.length) {
      setCurrentImageIndex(0)
    }
  }, [displayImages.length, currentImageIndex])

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

  const showPrevImage = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation()
      if (displayImages.length <= 1) return
      setCurrentImageIndex((prev) => (prev === 0 ? displayImages.length - 1 : prev - 1))
    },
    [displayImages.length]
  )

  const showNextImage = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation()
      if (displayImages.length <= 1) return
      setCurrentImageIndex((prev) => (prev === displayImages.length - 1 ? 0 : prev + 1))
    },
    [displayImages.length]
  )

  useEffect(() => {
    if (!isModalOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsModalOpen(false)
      } else if (event.key === "ArrowLeft") {
        showPrevImage()
      } else if (event.key === "ArrowRight") {
        showNextImage()
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [isModalOpen, showPrevImage, showNextImage])

  const handleMainImageKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault()
      showPrevImage()
    } else if (event.key === "ArrowRight") {
      event.preventDefault()
      showNextImage()
    }
  }

  if (displayImages.length === 0) {
    return (
      <div className="product-image-gallery relative aspect-[3/4] overflow-hidden bg-secondary rounded-lg flex items-center justify-center">
        <Image
          src={fallbackImage || "/diverse-products-still-life.png"}
          alt={productName}
          fill
          className="object-cover"
        />
      </div>
    )
  }

  const activeImageUrl =
    getOptimizedImageUrl(displayImages[currentImageIndex], fallbackImage, 1000, 1250) ||
    "/placeholder.svg"

  const modalContent = isModalOpen && (
    <div
      className="fixed inset-0 w-screen h-screen bg-black/90 backdrop-blur-sm z-50 flex flex-col"
      onClick={() => setIsModalOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label={`${productName} image gallery`}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between px-4 py-3 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="text-sm font-medium">
          {currentImageIndex + 1} / {displayImages.length}
        </span>
        <button
          type="button"
          onClick={() => setIsModalOpen(false)}
          className="bg-white/20 hover:bg-white/30 text-white p-2 rounded-md transition-colors"
          aria-label="Close modal"
        >
          <X size={20} />
        </button>
      </div>

      {/* Main Modal Image */}
      <div
        className="relative flex-1 min-h-0 flex items-center justify-center px-12 md:px-16"
        onClick={(e) => e.stopPropagation()}
      >
        {displayImages.length > 1 && (
          <button
            type="button"
            onClick={showPrevImage}
            className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 z-10 text-white bg-black/40 hover:bg-black/60 p-2 rounded-full transition-colors"
            aria-label="Previous image"
          >
            <ChevronLeft size={28} />
          </button>
        )}

        <div className="relative w-full h-full">
          <Image
            src={activeImageUrl}
            alt={`${productName} - Image ${currentImageIndex + 1}`}
            fill
            className="object-contain"
          />
        </div>

        {displayImages.length > 1 && (
          <button
            type="button"
            onClick={showNextImage}
            className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 z-10 text-white bg-black/40 hover:bg-black/60 p-2 rounded-full transition-colors"
            aria-label="Next image"
          >
            <ChevronRight size={28} />
          </button>
        )}
      </div>

      {/* Modal Thumbnails */}
      {displayImages.length > 1 && (
        <div
          className="p-4 flex gap-2 justify-center overflow-x-auto bg-black/60"
          onClick={(e) => e.stopPropagation()}
        >
          {displayImages.map((image, index) => {
            const thumbUrl = getOptimizedImageUrl(image, fallbackImage, 120, 150)
            return (
              <button
                key={index}
                type="button"
                onClick={() => setCurrentImageIndex(index)}
                className={`relative w-14 h-18 md:w-16 md:h-20 rounded-md overflow-hidden flex-shrink-0 transition-all ${
                  currentImageIndex === index
                    ? "ring-2 ring-white opacity-100"
                    : "opacity-60 hover:opacity-100"
                }`}
                aria-label={`View image ${index + 1}`}
              >
                <Image
                  src={thumbUrl || "/placeholder.svg"}
                  alt={`${productName} thumbnail ${index + 1}`}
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

  return (
    <>
      <div className="product-image-gallery flex flex-col gap-3">
        {/* Primary Viewer with Prev/Next Navigation */}
        <div
          tabIndex={0}
          onKeyDown={handleMainImageKeyDown}
          className="relative aspect-[3/4] overflow-hidden bg-secondary rounded-lg group focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <Image
            src={activeImageUrl}
            alt={`${productName} - Image ${currentImageIndex + 1}`}
            fill
            priority
            className="object-cover cursor-zoom-in transition-transform duration-300 group-hover:scale-[1.02]"
            onClick={() => setIsModalOpen(true)}
          />

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="absolute top-3 right-3 bg-background/80 hover:bg-background text-foreground p-2 rounded-full shadow-sm transition-colors"
            aria-label="Expand image"
          >
            <Expand className="w-4 h-4" />
          </button>

          {displayImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={showPrevImage}
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-background/85 hover:bg-background text-foreground p-2 rounded-full shadow-sm transition-colors"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={showNextImage}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-background/85 hover:bg-background text-foreground p-2 rounded-full shadow-sm transition-colors"
                aria-label="Next image"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              <div className="absolute bottom-3 right-3 bg-black/65 text-white text-xs font-medium px-2.5 py-1 rounded-full">
                {currentImageIndex + 1} / {displayImages.length}
              </div>
            </>
          )}
        </div>

        {/* All Images Thumbnail Strip */}
        {displayImages.length > 1 && (
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
            {displayImages.map((image, index) => {
              const thumbUrl = getOptimizedImageUrl(image, fallbackImage, 240, 300)
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => setCurrentImageIndex(index)}
                  className={`relative aspect-[3/4] rounded-md overflow-hidden bg-secondary transition-all ${
                    currentImageIndex === index
                      ? "ring-2 ring-primary ring-offset-2 opacity-100"
                      : "opacity-70 hover:opacity-100"
                  }`}
                  aria-label={`Select image ${index + 1} of ${displayImages.length}`}
                  aria-current={currentImageIndex === index ? "true" : undefined}
                >
                  <Image
                    src={thumbUrl || "/placeholder.svg"}
                    alt={`${productName} - Thumbnail ${index + 1}`}
                    fill
                    className="object-cover"
                    loading={index < 4 ? "eager" : "lazy"}
                  />
                </button>
              )
            })}
          </div>
        )}
      </div>

      {mounted && createPortal(modalContent, document.body)}
    </>
  )
}

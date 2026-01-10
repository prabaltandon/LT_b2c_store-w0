"use client"

import { useState } from "react"
import { createPortal } from "react-dom"
import { ProductImageGallery } from "@/components/product-image-gallery"
import { X } from "lucide-react"
import type { SanityProduct } from "@/lib/sanity-queries"

interface QuickViewModalProps {
  product: SanityProduct
  isOpen: boolean
  onClose: () => void
}

export function QuickViewModal({ product, isOpen, onClose }: QuickViewModalProps) {
  const [mounted, setMounted] = useState(false)

  // Ensure component is mounted before rendering portal
  if (typeof window !== "undefined" && !mounted) {
    setMounted(true)
  }

  if (!isOpen) return null

  const modalContent = (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-background rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 text-white p-2 rounded-md transition-colors z-10"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Content */}
        <div className="grid md:grid-cols-2 gap-6 p-6 pt-12">
          {/* Image Gallery */}
          <div>
            <ProductImageGallery
              images={product.images || (product.image ? [product.image] : [])}
              fallbackImage={product.fallbackImage}
              productName={product.name}
            />
          </div>

          {/* Existing code goes here */}
        </div>
      </div>
    </div>
  )

  return mounted ? createPortal(modalContent, document.body) : null
}

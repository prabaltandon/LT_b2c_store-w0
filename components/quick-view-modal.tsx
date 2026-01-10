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
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-70 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-background rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-muted hover:bg-muted/80 text-foreground p-2 rounded-md transition-colors z-90"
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

          {/* Product Details */}
          <div className="flex flex-col gap-4">
            <div>
              <h3 className="text-xs uppercase text-muted-foreground">Category</h3>
              <p className="text-foreground font-medium">{product.category}</p>
            </div>

            <div>
              <h3 className="text-xs uppercase text-muted-foreground">Product Name</h3>
              <p className="text-lg font-bold text-foreground">{product.name}</p>
            </div>

            {product.color && (
              <div>
                <h3 className="text-xs uppercase text-muted-foreground">Color</h3>
                <p className="text-foreground">{product.color}</p>
              </div>
            )}

            {product.materials && product.materials.length > 0 && (
              <div>
                <h3 className="text-xs uppercase text-muted-foreground">Materials</h3>
                <p className="text-sm text-foreground">{product.materials.join(", ")}</p>
              </div>
            )}

            <div className="mt-auto pt-4">
              <a
                href={`/shop/${product.category?.toLowerCase()}/` + product.slug.current}
                className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
              >
                View Full Details
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  return mounted ? createPortal(modalContent, document.body) : null
}

"use client"

import { useState } from "react"
import { createPortal } from "react-dom"
import { ProductImageGallery } from "@/components/product-image-gallery"
import { X, Check } from "lucide-react"
import type { SanityProduct } from "@/lib/sanity-queries"

interface QuickViewModalProps {
  product: SanityProduct
  isOpen: boolean
  onClose: () => void
  gender?: string
}

export function QuickViewModal({ product, isOpen, onClose, gender = "kids" }: QuickViewModalProps) {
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
            {/* Product Name - Main heading */}
            <div>
              <h1 className="text-2xl font-serif mb-2">{product.name}</h1>
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3">{product.category}</p>
            </div>

            {/* Color with swatch */}
            {product.color && (
              <div className="flex items-center gap-3 mb-2">
                <div
                  className="w-6 h-6 rounded-full border-2 border-border"
                  style={{ backgroundColor: product.color }}
                  title={product.color}
                />
                <p className="text-sm text-muted-foreground">Color: {product.color}</p>
              </div>
            )}

            {/* Materials */}
            {product.materials && product.materials.length > 0 && (
              <div className="mt-4">
                <h2 className="text-sm font-medium uppercase tracking-wider mb-3">Materials</h2>
                <ul className="space-y-2">
                  {product.materials.map((material) => (
                    <li key={material} className="flex items-start gap-3 text-sm">
                      <Check className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <span>{material}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* View Full Details Button */}
            <div className="mt-auto pt-4">
              <a
                href={`/shop/${gender}/${product.slug.current}`}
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

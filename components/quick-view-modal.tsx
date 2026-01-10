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
        className="bg-background rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="sticky top-4 right-4 absolute p-2 bg-secondary hover:bg-secondary/80 rounded-full transition-colors z-10"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Content */}
        <div className="grid md:grid-cols-2 gap-6 p-6">
          {/* Image Gallery */}
          <div>
            <ProductImageGallery
              images={product.images || (product.image ? [product.image] : [])}
              fallbackImage={product.fallbackImage}
              productName={product.name}
            />
          </div>

          {/* Product Info */}
          <div className="space-y-4">
            <div>
              <h2 className="text-2xl md:text-3xl font-serif mb-2">{product.name}</h2>
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3">{product.category}</p>
              <div className="flex items-center gap-3">
                <div
                  className="w-6 h-6 rounded-full border-2 border-border"
                  style={{ backgroundColor: product.color }}
                  title={product.color}
                />
                <p className="text-sm text-muted-foreground">Color: {product.color}</p>
              </div>
            </div>

            <div>
              <p className="text-lg font-medium">Check price on Amazon</p>
              <p className="text-2xl font-semibold mt-1">₹{product.price}</p>
            </div>

            {/* Materials */}
            {product.materials && product.materials.length > 0 && (
              <div>
                <h3 className="text-sm font-medium uppercase tracking-wider mb-2">Materials</h3>
                <ul className="space-y-1">
                  {product.materials.map((material) => (
                    <li key={material} className="text-sm text-muted-foreground">
                      • {material}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* View Details Link */}
            <div className="pt-4 border-t border-border">
              <a
                href={`/shop/${product.gender || "men"}/${product.slug?.current || product.slug}`}
                className="text-primary hover:underline font-medium text-sm"
                onClick={onClose}
              >
                View Full Details →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  return mounted ? createPortal(modalContent, document.body) : null
}

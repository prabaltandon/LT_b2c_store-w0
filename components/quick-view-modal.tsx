"use client"

import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { ProductImageGallery } from "@/components/product-image-gallery"
import { X, ArrowRight } from "lucide-react"
import type { Product } from "@/lib/db-queries"
import { productDetailsStyles } from "@/lib/product-details-styles"
import { ProductDetailsCollapsible } from "@/components/product-details-collapsible"

interface QuickViewModalProps {
  product: Product
  isOpen: boolean
  onClose: () => void
  gender?: string
}

export function QuickViewModal({ product, isOpen, onClose, gender = "kids" }: QuickViewModalProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted || !isOpen) return null

  const modalContent = (
    <div className={productDetailsStyles.modal.overlay} onClick={onClose}>
      <div className={productDetailsStyles.modal.content} onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className={productDetailsStyles.buttons.closeButton} aria-label="Close modal">
          <X className="w-5 h-5" />
        </button>

        {/* Modal Content */}
        <div className={productDetailsStyles.modal.grid}>
          {/* Image Gallery */}
          <div>
            <ProductImageGallery
              images={product.images && product.images.length > 0 ? product.images : (product.image ? [product.image] : [])}
              fallbackImage={product.fallbackImage}
              productName={product.name}
            />
          </div>

          {/* Product Details */}
          <div className={productDetailsStyles.productInfo.container}>
            {/* Product Name - Main heading */}
            <div className={productDetailsStyles.productInfo.nameContainer}>
              <h1 className={productDetailsStyles.productInfo.name}>{product.name}</h1>
              <p className={productDetailsStyles.productInfo.category}>{product.category}</p>
            </div>

            {/* Color with swatch */}
            {product.color && (
              <div className={productDetailsStyles.productInfo.colorContainer}>
                <div
                  className={productDetailsStyles.productInfo.colorSwatch}
                  style={{ backgroundColor: product.color }}
                  title={product.color}
                />
                <p className={productDetailsStyles.productInfo.colorText}>Color: {product.color}</p>
              </div>
            )}

            {/* Product Description */}
            {product.productDescription && (
              <ProductDetailsCollapsible title="Product Description" content={product.productDescription} />
            )}

            {/* Fabric & Quality Details */}
            {product.fabricQuality && (
              <ProductDetailsCollapsible title="Fabric & Quality Details" content={product.fabricQuality} />
            )}

            {/* View Full Details Button */}
            <div className="mt-auto pt-4 flex items-center gap-2 group cursor-pointer">
              <a
                href={`/shop/${gender}/${typeof product.slug === "string" ? product.slug : product.slug?.current || ""}`}
                className={`${productDetailsStyles.section.title} hover:text-primary transition-colors leading-relaxed`}
              >
                View Full Details
              </a>
              <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors group-hover:translate-x-1" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  return createPortal(modalContent, document.body)
}

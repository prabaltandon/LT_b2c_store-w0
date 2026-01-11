"use client"

import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { ProductImageGallery } from "@/components/product-image-gallery"
import { X, Check } from "lucide-react"
import type { SanityProduct } from "@/lib/sanity-queries"
import { productDetailsStyles } from "@/lib/product-details-styles"

interface QuickViewModalProps {
  product: SanityProduct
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
              images={product.images || (product.image ? [product.image] : [])}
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

            {/* Materials */}
            {product.materials && product.materials.length > 0 && (
              <div className={productDetailsStyles.materials.container}>
                <h2 className={productDetailsStyles.materials.title}>Materials</h2>
                <ul className={productDetailsStyles.materials.list}>
                  {product.materials.map((material) => (
                    <li key={material} className={productDetailsStyles.materials.item}>
                      <Check className={productDetailsStyles.materials.icon} />
                      <span>{material}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* View Full Details Button */}
            <div className="mt-auto pt-4">
              <a href={`/shop/${gender}/${product.slug.current}`} className={productDetailsStyles.buttons.primary}>
                View Full Details
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  return createPortal(modalContent, document.body)
}

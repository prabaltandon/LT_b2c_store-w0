"use client"

import { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { getOptimizedImageUrl } from "@/lib/image-utils"
import Link from "next/link"
import { QuickViewModal } from "@/components/quick-view-modal"
import type { SanityProduct } from "@/lib/sanity-queries"

interface ProductCardProps {
  name: string
  price: number | string
  image?: any
  fallbackImage?: string
  category: string
  slug?: string | { current: string }
  href?: string
  sanityImage?: any
  gender?: string
  product?: SanityProduct
}

export function ProductCard({
  name,
  price,
  image,
  fallbackImage,
  category,
  slug,
  href,
  sanityImage,
  gender = "kids",
  product,
}: ProductCardProps) {
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false)
  const imageUrl = getOptimizedImageUrl(sanityImage || image, fallbackImage, 400, 500)

  const slugString = typeof slug === "string" ? slug : slug?.current || ""
  const productLink = href || (slugString ? `/shop/${gender}/${slugString}` : "#")

  return (
    <>
      <Link href={productLink}>
        <div className="group cursor-pointer">
          <div className="relative aspect-[3/4] overflow-hidden bg-secondary rounded-lg mb-3">
            <Image
              src={imageUrl || "/placeholder.svg"}
              alt={name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
            <Button
              variant="secondary"
              size="sm"
              className="absolute bottom-3 left-3 right-3 md:bottom-4 md:left-4 md:right-4 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 md:translate-y-4 transition-all duration-300 h-10 md:h-11 text-sm"
              onClick={(e) => {
                e.preventDefault()
                if (product) {
                  setIsQuickViewOpen(true)
                }
              }}
            >
              Quick View
            </Button>
          </div>
          <div className="space-y-0.5 md:space-y-1 px-1">
            <p className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-widest">{category}</p>
            <h3 className="text-sm md:text-lg font-serif leading-tight">{name}</h3>
            <p className="text-sm font-medium pt-0.5">₹{typeof price === "number" ? (price * 83).toFixed(0) : price}</p>
          </div>
        </div>
      </Link>

      {product && (
        <QuickViewModal product={product} isOpen={isQuickViewOpen} onClose={() => setIsQuickViewOpen(false)} />
      )}
    </>
  )
}

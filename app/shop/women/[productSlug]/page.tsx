import { notFound } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { getProductBySlug } from "@/lib/sanity-queries"
import { getOptimizedImageUrl } from "@/lib/image-utils"
import { ArrowLeft, Check, Minus, Plus } from "lucide-react"

interface ProductPageProps {
  params: Promise<{
    productSlug: string
  }>
}

export default async function WomenProductPage({ params }: ProductPageProps) {
  const { productSlug } = await params
  const product = await getProductBySlug(productSlug)

  if (!product) {
    notFound()
  }

  const imageUrl = getOptimizedImageUrl(product.image, product.fallbackImage, 800, 1000)

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-6 md:py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-foreground transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link href="/shop/women" className="hover:text-foreground transition-colors">
            Women
          </Link>
          <span>/</span>
          <span className="text-foreground">{product.name}</span>
        </div>

        <Link
          href="/shop/women"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Products
        </Link>

        {/* Product Details */}
        <div className="grid md:grid-cols-2 gap-8 md:gap-12 mb-16">
          {/* Image Section */}
          <div>
            <div className="relative aspect-[3/4] overflow-hidden bg-secondary rounded-lg sticky top-20">
              <Image src={imageUrl || "/placeholder.svg"} alt={product.name} fill className="object-cover" priority />
            </div>
          </div>

          {/* Product Info Section */}
          <div>
            <div className="sticky top-20 space-y-8">
              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">{product.category}</p>
                <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">{product.category}</p>
                <h1 className="text-4xl md:text-5xl font-serif mb-4">{product.name}</h1>
                <p className="text-2xl font-medium">
                  ₹{typeof product.price === "number" ? (product.price * 83).toFixed(2) : product.price}
                </p>
                <p className="text-sm text-muted-foreground">
                  (${typeof product.price === "number" ? product.price.toFixed(2) : product.price})
                </p>
              </div>

              {/* Description */}
              {product.description && (
                <div>
                  <h2 className="text-sm font-medium uppercase tracking-wider mb-3">Description</h2>
                  <p className="text-muted-foreground leading-relaxed">{product.description}</p>
                </div>
              )}

              {/* Materials */}
              {product.materials && product.materials.length > 0 && (
                <div>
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

              {/* Size Selection */}
              <div>
                <h2 className="text-sm font-medium uppercase tracking-wider mb-4">Size</h2>
                <div className="grid grid-cols-4 gap-3">
                  {["XS", "S", "M", "L", "XL", "XXL"].map((size) => {
                    const sizeData = product.sizeInventory?.find((s) => s.size === size)
                    const quantity = sizeData?.quantity ?? 0
                    const isAvailable = quantity > 0
                    return (
                      <button
                        key={size}
                        disabled={!isAvailable}
                        className={`py-3 px-4 border rounded-lg transition-colors text-sm font-medium flex flex-col items-center gap-1 ${
                          isAvailable
                            ? "border-border hover:border-foreground cursor-pointer"
                            : "border-muted bg-muted/50 cursor-not-allowed opacity-50"
                        }`}
                      >
                        <span>{size}</span>
                        <span className="text-xs text-muted-foreground">
                          {quantity > 0 ? `${quantity} in stock` : "Out of stock"}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Quantity */}
              <div>
                <h2 className="text-sm font-medium uppercase tracking-wider mb-4">Quantity</h2>
                <div className="flex items-center gap-4 border border-border rounded-lg w-fit p-2">
                  <button className="p-1 hover:bg-secondary rounded transition-colors">
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-medium w-8 text-center">1</span>
                  <button className="p-1 hover:bg-secondary rounded transition-colors">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Add to Cart Button */}
              <Button size="lg" className="w-full h-12 text-base">
                Add to Cart
              </Button>

              {/* Additional Info */}
              <div className="pt-6 border-t border-border space-y-3 text-sm text-muted-foreground">
                <p>Free shipping on orders over $100</p>
                <p>Easy returns within 30 days</p>
                <p>Premium sustainable materials</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

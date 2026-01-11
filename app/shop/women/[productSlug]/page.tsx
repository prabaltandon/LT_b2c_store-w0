import { notFound } from "next/navigation"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { ProductImageGallery } from "@/components/product-image-gallery"
import { getProductBySlug } from "@/lib/sanity-queries"
import { ArrowLeft, Check, ExternalLink } from "lucide-react"
import { ProductShareButtons } from "@/components/product-share-buttons"
import { ProductDetailsCollapsible } from "@/components/product-details-collapsible"

interface ProductPageProps {
  params: Promise<{
    productSlug: string
  }>
}

export default async function WomenProductPage({ params }: ProductPageProps) {
  const { productSlug } = await params
  const product = await getProductBySlug(productSlug)

  console.log("[v0] Product fetched:", {
    productSlug,
    productName: product?.name,
    hasProductDescription: !!product?.productDescription,
    productDescriptionLength: product?.productDescription?.length,
    productDescriptionContent: product?.productDescription,
    hasDesignDescription: !!product?.designDescription,
    designDescriptionLength: product?.designDescription?.length,
    hasFabricQuality: !!product?.fabricQuality,
    fabricQualityLength: product?.fabricQuality?.length,
    whyYouWillLoveItLength: product?.whyYouWillLoveIt?.length,
    allFields: {
      productDescription: product?.productDescription,
      designDescription: product?.designDescription,
      fabricQuality: product?.fabricQuality,
      whyYouWillLoveIt: product?.whyYouWillLoveIt,
      stylingSuggestions: product?.stylingSuggestions,
      sizeGuide: product?.sizeGuide,
      washCare: product?.washCare,
      perfectFor: product?.perfectFor,
    },
  })

  if (!product) {
    notFound()
  }

  const productUrl = `${process.env.NEXT_PUBLIC_APP_URL || "https://lagorithreads.com"}/shop/women/${productSlug}`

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
          <div className="md:sticky md:top-20 md:h-fit">
            <ProductImageGallery
              images={product.images || (product.image ? [product.image] : [])}
              fallbackImage={product.fallbackImage}
              productName={product.name}
            />
          </div>

          {/* Product Info Section */}
          <div>
            <div className="md:sticky md:top-20 space-y-8">
              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">{product.category}</p>
                <h1 className="text-4xl md:text-5xl font-serif mb-4">{product.name}</h1>
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="w-8 h-8 rounded-full border-2 border-border"
                    style={{ backgroundColor: product.color }}
                    title={product.color}
                  />
                  <p className="text-sm text-muted-foreground">Color: {product.color}</p>
                </div>
                {/* Shop on Amazon button below color */}
                {product.amazonLink ? (
                  <a href={product.amazonLink} target="_blank" rel="noopener noreferrer" className="w-full block mt-4">
                    <Button size="lg" className="w-full h-12 text-base flex items-center justify-center gap-2">
                      Shop on Amazon
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  </a>
                ) : (
                  <Button size="lg" disabled className="w-full h-12 text-base mt-4" title="Amazon link not available">
                    Shop on Amazon
                  </Button>
                )}
              </div>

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

              <ProductShareButtons productName={product.name} productUrl={productUrl} />

              {/* Additional Info */}
              <div className="pt-6 border-t border-border space-y-3 text-sm text-muted-foreground">
                <p>Free shipping on orders over ₹5000</p>
                <p>Easy returns within 30 days</p>
                <p>Premium sustainable materials</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 mt-16">
          <h2 className="text-2xl font-serif mb-6">Product Details</h2>
          <ProductDetailsCollapsible title="Product Description" content={product.productDescription} />
          <ProductDetailsCollapsible title="Design Description" content={product.designDescription} />
          <ProductDetailsCollapsible title="Fabric & Quality Details" content={product.fabricQuality} />
          <ProductDetailsCollapsible title="Why You'll Love It" content={product.whyYouWillLoveIt} />
          <ProductDetailsCollapsible title="Styling Suggestions" content={product.stylingSuggestions} />
          <ProductDetailsCollapsible title="Size Guide" content={product.sizeGuide} />
          <ProductDetailsCollapsible title="Wash Care" content={product.washCare} />
          <ProductDetailsCollapsible title="Perfect For" content={product.perfectFor} />
        </div>
      </div>
    </div>
  )
}

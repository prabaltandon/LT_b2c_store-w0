import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { ProductImageGallery } from "@/components/product-image-gallery"
import { ProductShareButtons } from "@/components/product-share-buttons"
import { ProductDetailsCollapsible } from "@/components/product-details-collapsible"
import { ProductPoliciesSection } from "@/components/product-policies-section"
import { ProductReviews } from "@/components/product-reviews"
import { ProductDetailClient } from "@/components/product-detail-client"
import { getProductBySlug } from "@/lib/db-queries"

interface ProductDetailPageViewProps {
  gender: "men" | "women" | "kids"
  genderLabel: string
  productSlug: string
}

export async function ProductDetailPageView({
  gender,
  genderLabel,
  productSlug,
}: ProductDetailPageViewProps) {
  const product = await getProductBySlug(productSlug)

  if (!product) {
    notFound()
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://lagorithreads.co.in"
  const productUrl = `${baseUrl}/shop/${gender}/${productSlug}`
  const categoryHref = `/shop/${gender}`

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 md:py-8">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-foreground transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link href={categoryHref} className="hover:text-foreground transition-colors">
            {genderLabel}
          </Link>
          <span>/</span>
          <span className="text-foreground">{product.name}</span>
        </div>

        <Link
          href={categoryHref}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Products
        </Link>

        <div className="grid md:grid-cols-2 gap-8 md:gap-12">
          <div className="md:sticky md:top-20 md:h-fit">
            <ProductImageGallery
              images={
                product.images && product.images.length > 0
                  ? product.images
                  : product.image
                    ? [product.image]
                    : []
              }
              fallbackImage={product.fallbackImage}
              productName={product.name}
            />
          </div>

          <div className="space-y-8">
            <div className="space-y-6">
              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">
                  {product.category}
                </p>
                <h1 className="text-4xl md:text-5xl font-serif mb-4">{product.name}</h1>
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="w-8 h-8 rounded-full border-2 border-border"
                    style={{ backgroundColor: product.color }}
                    title={product.color}
                  />
                  <p className="text-sm text-muted-foreground">Color: {product.color}</p>
                </div>
                <p className="text-2xl font-semibold mb-4">₹{product.price?.toLocaleString("en-IN")}</p>
              </div>

              <ProductDetailClient
                productId={product._id}
                productSlug={product.slug?.current}
                productName={product.name}
                price={product.price}
                productColor={product.color}
                gender={gender}
                sizeInventory={product.sizeInventory || []}
                image={product.image}
              />

              <ProductShareButtons productName={product.name} productUrl={productUrl} />
            </div>

            <div className="space-y-4">
              <ProductDetailsCollapsible title="Product Description" content={product.productDescription} />
              <ProductDetailsCollapsible title="Design Description" content={product.designDescription} />
              <ProductDetailsCollapsible title="Fabric & Quality Details" content={product.fabricQuality} />
              <ProductDetailsCollapsible title="Why You'll Love It" content={product.whyYouWillLoveIt} />
              <ProductDetailsCollapsible title="Styling Suggestions" content={product.stylingSuggestions} />
              <ProductDetailsCollapsible title="Size Guide" content={product.sizeGuide} />
              <ProductDetailsCollapsible title="Wash Care" content={product.washCare} />
              <ProductDetailsCollapsible title="Perfect For" content={product.perfectFor} />
            </div>

            <ProductPoliciesSection />

            <ProductReviews
              productId={product._id}
              productSlug={productSlug}
              existingReviews={product.reviews || []}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

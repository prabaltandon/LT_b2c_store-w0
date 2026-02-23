import { notFound } from "next/navigation"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { ProductImageGallery } from "@/components/product-image-gallery"
import { getProductBySlug } from "@/lib/sanity-queries"
import { ArrowLeft, ExternalLink } from "lucide-react"
import { ProductShareButtons } from "@/components/product-share-buttons"
import { ProductDetailsCollapsible } from "@/components/product-details-collapsible"
import { ProductPoliciesSection } from "@/components/product-policies-section"
import { ProductReviews } from "@/components/product-reviews"
import { ProductDetailClient } from "./product-detail-client"

interface ProductPageProps {
  params: {
    productSlug: string
  }
}

export default async function WomenProductPage({ params }: ProductPageProps) {
  const { productSlug } = params

  const product = await getProductBySlug(productSlug)

  if (product) {
    console.log("\n========== PRODUCT DATA DEBUG ==========")
    console.log("[v0] Product Name:", product.name)
    console.log("[v0] Product ID:", product._id)

    console.log("\n--- Product Description ---")
    console.log("[v0] Type:", typeof product.productDescription)
    console.log("[v0] Is Array:", Array.isArray(product.productDescription))
    console.log("[v0] Length:", product.productDescription?.length)
    console.log("[v0] Raw Content:", JSON.stringify(product.productDescription, null, 2))

    console.log("\n--- Design Description ---")
    console.log("[v0] Type:", typeof product.designDescription)
    console.log("[v0] Is Array:", Array.isArray(product.designDescription))
    console.log("[v0] Length:", product.designDescription?.length)
    console.log("[v0] Raw Content:", JSON.stringify(product.designDescription, null, 2))

    console.log("\n--- Fabric Quality ---")
    console.log("[v0] Type:", typeof product.fabricQuality)
    console.log("[v0] Is Array:", Array.isArray(product.fabricQuality))
    console.log("[v0] Length:", product.fabricQuality?.length)
    console.log("[v0] Raw Content:", JSON.stringify(product.fabricQuality, null, 2))

    console.log("\n--- Why You'll Love It ---")
    console.log("[v0] Type:", typeof product.whyYouWillLoveIt)
    console.log("[v0] Is Array:", Array.isArray(product.whyYouWillLoveIt))
    console.log("[v0] Length:", product.whyYouWillLoveIt?.length)
    console.log("[v0] Raw Content:", JSON.stringify(product.whyYouWillLoveIt, null, 2))

    console.log("\n--- Styling Suggestions ---")
    console.log("[v0] Type:", typeof product.stylingSuggestions)
    console.log("[v0] Is Array:", Array.isArray(product.stylingSuggestions))
    console.log("[v0] Length:", product.stylingSuggestions?.length)
    console.log("[v0] Raw Content:", JSON.stringify(product.stylingSuggestions, null, 2))

    console.log("\n--- Size Guide ---")
    console.log("[v0] Type:", typeof product.sizeGuide)
    console.log("[v0] Is Array:", Array.isArray(product.sizeGuide))
    console.log("[v0] Length:", product.sizeGuide?.length)
    console.log("[v0] Raw Content:", JSON.stringify(product.sizeGuide, null, 2))

    console.log("\n--- Wash Care ---")
    console.log("[v0] Type:", typeof product.washCare)
    console.log("[v0] Is Array:", Array.isArray(product.washCare))
    console.log("[v0] Length:", product.washCare?.length)
    console.log("[v0] Raw Content:", JSON.stringify(product.washCare, null, 2))

    console.log("\n--- Perfect For ---")
    console.log("[v0] Type:", typeof product.perfectFor)
    console.log("[v0] Is Array:", Array.isArray(product.perfectFor))
    console.log("[v0] Length:", product.perfectFor?.length)
    console.log("[v0] Raw Content:", JSON.stringify(product.perfectFor, null, 2))

    console.log("\n========== END DEBUG ==========\n")
  }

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
        <div className="grid md:grid-cols-2 gap-8 md:gap-12">
          {/* Left Column - Product Images */}
          <div className="md:sticky md:top-20 md:h-fit">
            <ProductImageGallery
              images={product.images || (product.image ? [product.image] : [])}
              fallbackImage={product.fallbackImage}
              productName={product.name}
            />
          </div>

          {/* Right Column - Product Info and Details */}
          <div className="space-y-8">
            {/* Product Header */}
            <div className="space-y-6">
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
                <p className="text-2xl font-semibold mb-4">₹{product.price?.toLocaleString('en-IN')}</p>
              </div>

              <ProductDetailClient
                productId={product._id}
                productSlug={product.slug?.current}
                productName={product.name}
                price={product.price}
                productColor={product.color}
                gender="women"
                sizeInventory={product.sizeInventory || []}
                image={product.image}
              />

              <ProductShareButtons productName={product.name} productUrl={productUrl} />
            </div>

            {/* Product Details Collapsible Sections */}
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

            {/* Shipping & Policies */}
            <ProductPoliciesSection />

            {/* Customer Reviews */}
            <ProductReviews productId={product._id} productSlug={productSlug} existingReviews={product.reviews || []} />
          </div>
        </div>
      </div>
    </div>
  )
}

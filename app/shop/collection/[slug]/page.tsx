import { notFound } from "next/navigation"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { getCollectionBySlug } from "@/lib/sanity-queries"
import { ArrowLeft } from "lucide-react"
import { ProductGrid } from "@/components/ProductFilters/ProductGrid"

interface CollectionPageProps {
  params: Promise<{
    slug: string
  }>
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { slug } = await params
  console.log("[v0] Collection page - slug:", slug)
  const collection = await getCollectionBySlug(slug)
  console.log("[v0] Collection page - collection found:", !!collection, collection?.title)
  
  if (collection?.products) {
    console.log("[v0] Collection products count:", collection.products.length)
    console.log("[v0] First product sample:", collection.products[0] ? {
      _id: collection.products[0]._id,
      name: collection.products[0].name,
      price: collection.products[0].price,
      hasImage: !!collection.products[0].image,
      gender: collection.products[0].gender
    } : null)
  }

  if (!collection) {
    console.log("[v0] Collection not found for slug:", slug)
    notFound()
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-12 md:py-16">
        {/* Back Button */}
        <Link href="/" className="inline-flex items-center gap-2 text-sm mb-8 hover:text-muted-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>

        {/* Collection Header */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-serif mb-4">{collection.title}</h1>
          {collection.description && <p className="text-lg text-muted-foreground">{collection.description}</p>}
        </div>

        {/* Products Grid */}
        {collection.products && collection.products.length > 0 ? (
          <ProductGrid products={collection.products} />
        ) : (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-6">No products in this collection yet.</p>
            <Link href="/">
              <Button variant="outline" className="rounded-full bg-transparent">
                Continue Shopping
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

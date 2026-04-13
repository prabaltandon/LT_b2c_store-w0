import { getCollectionBySlug } from "@/lib/sanity-queries"
import { type NextRequest, NextResponse } from "next/server"

function getFilterOptions(products: any[]) {
  const categories = new Set<string>()
  const colors = new Set<string>()

  products.forEach((product) => {
    if (product.category) categories.add(product.category)
    if (product.color) colors.add(product.color)
  })

  return {
    categories: Array.from(categories).sort(),
    colors: Array.from(colors).sort(),
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    const collection = await getCollectionBySlug(slug)

    if (!collection) {
      return NextResponse.json({ error: "Collection not found" }, { status: 404 })
    }

    const filterOptions = getFilterOptions(collection.products || [])

    return NextResponse.json(
      {
        collection,
        products: collection.products || [],
        filterOptions,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    )
  } catch (error) {
    console.error("[v0] Error fetching collection:", error)
    return NextResponse.json({ error: "Failed to fetch collection" }, { status: 500 })
  }
}

import { getProductsByGender, getAllProducts, getFeaturedProducts } from "@/lib/sanity-queries"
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

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const gender = searchParams.get("gender")
    const featured = searchParams.get("featured")

    console.log("[v0] API products route - featured:", featured, "gender:", gender)

    let products = []

    if (featured === "true") {
      console.log("[v0] Fetching featured products from API...")
      products = await getFeaturedProducts()
      console.log("[v0] Featured products returned from API:", products.length)
    } else if (gender) {
      products = await getProductsByGender(gender)
    } else {
      products = await getAllProducts()
    }

    const filterOptions = getFilterOptions(products)

    return NextResponse.json(
      { products, filterOptions },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
        },
      },
    )
  } catch (error) {
    console.error("Error fetching products:", error)
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 })
  }
}

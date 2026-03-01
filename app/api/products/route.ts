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

    let products = []
    let cacheControl = "public, s-maxage=300, stale-while-revalidate=600" // 5 min cache for general products

    if (featured === "true") {
      products = await getFeaturedProducts()
      // Featured products cache longer since they change infrequently
      cacheControl = "public, s-maxage=3600, stale-while-revalidate=7200"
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
          "Cache-Control": cacheControl,
        },
      },
    )
  } catch (error) {
    console.error("Error fetching products:", error)
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 })
  }
}

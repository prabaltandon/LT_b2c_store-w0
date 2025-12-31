import { getProductsByGender, getAllProducts, getFeaturedProducts } from "@/lib/sanity-queries"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const gender = searchParams.get("gender")
    const featured = searchParams.get("featured")

    let products = []

    if (featured === "true") {
      products = await getFeaturedProducts()
    } else if (gender) {
      console.log("[v0] Fetching products for gender:", gender)
      products = await getProductsByGender(gender)
      console.log("[v0] Products returned:", products.length, products)
    } else {
      products = await getAllProducts()
    }

    return NextResponse.json(products, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
      },
    })
  } catch (error) {
    console.error("[v0] Error fetching products:", error)
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 })
  }
}

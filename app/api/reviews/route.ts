import { NextRequest, NextResponse } from "next/server"
import { client } from "@/sanity/lib/client"

interface ReviewPayload {
  productId: string
  rating: number
  comment: string
  customerName: string
  email: string
}

export async function POST(request: NextRequest) {
  try {
    const body: ReviewPayload = await request.json()
    const { productId, rating, comment, customerName, email } = body

    // Validate input
    if (!productId || !rating || !comment || !customerName || !email) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 })
    }

    // Create the review object
    const newReview = {
      rating,
      comment,
      customerName,
      email,
      createdAt: new Date().toISOString(),
    }

    console.log("[v0] Adding review to product:", productId, newReview)

    // Update the product with the new review
    const mutation = {
      patch: {
        id: productId,
        insert: {
          after: "reviews[-1]",
          items: [newReview],
        },
      },
    }

    const result = await client.mutate([mutation])
    console.log("[v0] Review mutation result:", result)

    return NextResponse.json(newReview, { status: 201 })
  } catch (error) {
    console.error("[v0] Error adding review:", error)
    return NextResponse.json({ error: "Failed to add review" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const productId = request.nextUrl.searchParams.get("productId")

    if (!productId) {
      return NextResponse.json({ error: "Missing productId" }, { status: 400 })
    }

    const query = `*[_id == $productId][0] { reviews }`
    const result = await client.fetch(query, { productId })

    return NextResponse.json(result?.reviews || [], { status: 200 })
  } catch (error) {
    console.error("[v0] Error fetching reviews:", error)
    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from "next/server"
import { sanityWriteClient } from "@/lib/sanity-write"

interface ReviewPayload {
  productId: string
  rating: number
  comment: string
  customerName: string
  email: string
}

// Helper function to convert plain text to Sanity block format
function textToBlock(text: string) {
  return [
    {
      _type: "block",
      _key: Math.random().toString(36).substring(2),
      style: "normal",
      markDefs: [],
      children: [
        {
          _type: "span",
          _key: Math.random().toString(36).substring(2),
          marks: [],
          text: text,
        },
      ],
    },
  ]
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

    // Convert plain text comment to Sanity block format
    const commentBlocks = textToBlock(comment)

    // Create the review object with block-formatted comment
    const newReview = {
      rating,
      comment: commentBlocks,
      customerName,
      email,
      createdAt: new Date().toISOString(),
    }

    console.log("[v0] Adding review to product:", productId, newReview)

    // Update the product with the new review
    const result = await sanityWriteClient
      .patch(productId)
      .insert("after", "reviews[-1]", [newReview])
      .commit()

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
    const result = await sanityWriteClient.fetch(query, { productId })

    return NextResponse.json(result?.reviews || [], { status: 200 })
  } catch (error) {
    console.error("[v0] Error fetching reviews:", error)
    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 })
  }
}

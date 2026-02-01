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

    console.log("[v0] POST /api/reviews - Received payload:", { productId, rating, customerName, email, commentLength: comment?.length })

    // Validate input
    if (!productId || !rating || !comment || !customerName || !email) {
      console.log("[v0] POST /api/reviews - Missing required fields")
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    if (rating < 1 || rating > 5) {
      console.log("[v0] POST /api/reviews - Invalid rating:", rating)
      return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 })
    }

    // Convert plain text comment to Sanity block format
    const commentBlocks = textToBlock(comment)
    console.log("[v0] POST /api/reviews - Converted comment to blocks:", commentBlocks)

    // Create the review object with block-formatted comment
    const newReview = {
      _key: Math.random().toString(36).substring(2),
      rating,
      comment: commentBlocks,
      customerName,
      email,
      createdAt: new Date().toISOString(),
    }

    console.log("[v0] POST /api/reviews - Adding review to product:", productId)
    console.log("[v0] POST /api/reviews - Review object:", JSON.stringify(newReview))

    // Use transaction to ensure the reviews array exists and append the review
    const result = await sanityWriteClient.transaction()
      .patch(productId, (patch) => 
        patch
          .setIfMissing({ reviews: [] })
          .append("reviews", [newReview])
      )
      .commit()

    console.log("[v0] POST /api/reviews - Mutation successful:", result[0]._id)
    
    // Verify the review was actually saved by fetching the product
    const verifyQuery = `*[_id == $productId][0] { reviews[] { _key, rating } }`
    const verifyResult = await sanityWriteClient.fetch(verifyQuery, { productId })
    console.log("[v0] POST /api/reviews - Verification fetch - Reviews count after append:", verifyResult?.reviews?.length || 0)
    if (verifyResult?.reviews?.length > 0) {
      console.log("[v0] POST /api/reviews - Last review _key:", verifyResult.reviews[verifyResult.reviews.length - 1]._key)
    }

    return NextResponse.json(newReview, { status: 201 })
  } catch (error) {
    console.error("[v0] POST /api/reviews - Error:", error)
    return NextResponse.json({ error: "Failed to add review" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const productId = request.nextUrl.searchParams.get("productId")
    console.log("[v0] GET /api/reviews - productId:", productId)

    if (!productId) {
      console.log("[v0] GET /api/reviews - Missing productId")
      return NextResponse.json({ error: "Missing productId" }, { status: 400 })
    }

    const query = `*[_id == $productId][0] { reviews }`
    const result = await sanityWriteClient.fetch(query, { productId })
    
    console.log("[v0] GET /api/reviews - Query result:", result)
    console.log("[v0] GET /api/reviews - Reviews count:", result?.reviews?.length || 0)

    return NextResponse.json(result?.reviews || [], { status: 200 })
  } catch (error) {
    console.error("[v0] GET /api/reviews - Error:", error)
    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 })
  }
}

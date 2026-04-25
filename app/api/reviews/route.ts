import { NextRequest, NextResponse } from "next/server"
import { cms } from "@/lib/cms"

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

    console.log("[v0] [REVIEWS-API] POST /api/reviews - Received payload:", { 
      productId, 
      rating, 
      customerName, 
      email, 
      commentLength: comment?.length 
    })

    // Validate input
    if (!productId || !rating || !comment || !customerName || !email) {
      console.log("[v0] [REVIEWS-API] POST - Missing required fields")
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    if (rating < 1 || rating > 5) {
      console.log("[v0] [REVIEWS-API] POST - Invalid rating:", rating)
      return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 })
    }

    // Convert plain text comment to Sanity block format using the service
    const commentBlocks = cms.reviews.convertCommentToBlocks(comment)
    console.log("[v0] [REVIEWS-API] POST - Comment converted to blocks")

    // Create the review object
    const newReviewPayload = {
      rating,
      comment: commentBlocks,
      customerName,
      email,
      createdAt: new Date().toISOString(),
    }

    // Add review using the ReviewService
    const newReview = await cms.reviews.addReview(productId, newReviewPayload)

    console.log("[v0] [REVIEWS-API] POST - Review added successfully:", { 
      productId, 
      reviewKey: (newReview as any)._key,
      rating: newReview.rating
    })

    return NextResponse.json(newReview, { status: 201 })
  } catch (error) {
    console.error("[v0] [REVIEWS-API] POST - Error:", error)
    return NextResponse.json({ 
      error: "Failed to add review",
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const productId = request.nextUrl.searchParams.get("productId")
    console.log("[v0] [REVIEWS-API] GET /api/reviews - productId:", productId)

    if (!productId) {
      console.log("[v0] [REVIEWS-API] GET - Missing productId")
      return NextResponse.json({ error: "Missing productId" }, { status: 400 })
    }

    // Fetch reviews using the ReviewService
    console.log("[v0] [REVIEWS-API] Calling cms.reviews.getReviewsByProductId with:", { productId })
    const reviews = await cms.reviews.getReviewsByProductId(productId)
    
    console.log("[v0] [REVIEWS-API] GET - Reviews fetched from service:", { 
      productId, 
      reviewsCount: reviews.length,
      reviewsData: JSON.stringify(reviews).substring(0, 200) + "...",
    })

    console.log("[v0] [REVIEWS-API] Sending response with reviews:", {
      count: reviews.length,
      statusCode: 200,
    })

    return NextResponse.json(reviews, { status: 200 })
  } catch (error) {
    console.error("[v0] [REVIEWS-API] GET - Error:", error)
    return NextResponse.json({ 
      error: "Failed to fetch reviews",
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from "next/server"
import { auth, currentUser } from "@clerk/nextjs/server"
import { cms } from "@/lib/cms"
import { formatSupabaseError } from "@/lib/supabase/helpers"

interface ReviewPayload {
  productId: string
  rating: number
  comment: string
  customerName?: string
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const clerkUser = await currentUser()
    const userEmail = clerkUser?.primaryEmailAddress?.emailAddress || clerkUser?.emailAddresses?.[0]?.emailAddress
    if (!userEmail) {
      return NextResponse.json({ error: "User email not found" }, { status: 400 })
    }

    const body: ReviewPayload = await request.json()
    const { productId, rating, comment } = body
    const trimmedComment = typeof comment === "string" ? comment.trim() : ""

    // Validate input
    if (!productId || !trimmedComment || typeof rating !== "number") {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Rating must be an integer between 1 and 5" }, { status: 400 })
    }

    if (trimmedComment.length > 1000) {
      return NextResponse.json({ error: "Review comment must be 1000 characters or fewer" }, { status: 400 })
    }

    // Verify target product exists
    const product = await cms.products.getById(productId)
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    const customerName =
      clerkUser?.fullName ||
      [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(" ") ||
      body.customerName?.trim() ||
      "Verified Customer"

    // Convert plain text comment to PortableText block format using the service
    const commentBlocks = cms.reviews.convertCommentToBlocks(trimmedComment)

    // Create the review object
    const newReviewPayload = {
      rating,
      comment: commentBlocks,
      customerName,
      email: userEmail,
      clerkId: userId,
      createdAt: new Date().toISOString(),
    }

    // Add review using the resolved authoritative product primary key
    const newReview = await cms.reviews.addReview(product._id, newReviewPayload)

    return NextResponse.json(newReview, { status: 201 })
  } catch (error) {
    const details = formatSupabaseError(error)
    console.error("[REVIEWS-API] POST - Error:", details, error)
    return NextResponse.json({
      error: "Failed to add review",
      details,
    }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const productId = request.nextUrl.searchParams.get("productId")

    if (!productId) {
      return NextResponse.json({ error: "Missing productId" }, { status: 400 })
    }

    const reviews = await cms.reviews.getReviewsByProductId(productId)

    return NextResponse.json(reviews, { status: 200 })
  } catch (error) {
    const details = formatSupabaseError(error)
    console.error("[REVIEWS-API] GET - Error:", details, error)
    return NextResponse.json({
      error: "Failed to fetch reviews",
      details,
    }, { status: 500 })
  }
}

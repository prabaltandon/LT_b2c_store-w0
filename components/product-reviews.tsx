"use client"

import React from "react"
import { useUser, SignInButton } from "@clerk/nextjs"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Star } from "lucide-react"
import { PortableText } from "@portabletext/react"
import { sanitizeHtml } from "@/lib/sanitize-html"

interface Review {
  rating: number
  comment: any[] // Block content array for rich text
  customerName: string
  email: string
  createdAt: string
}

interface ProductReviewsProps {
  productId: string
  productSlug: string
  existingReviews?: Review[]
}

export function ProductReviews({ productId, productSlug, existingReviews = [] }: ProductReviewsProps) {
  const { user, isSignedIn } = useUser()
  const [reviews, setReviews] = useState<Review[]>(existingReviews)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    rating: 5,
    comment: "",
    customerName: "",
    email: "",
  })
  const [successMessage, setSuccessMessage] = useState("")
  const [errorMessage, setErrorMessage] = useState("")

  // Pre-fill form with user data when user logs in
  useEffect(() => {
    if (isSignedIn && user) {
      setFormData((prev) => ({
        ...prev,
        customerName: user.fullName || user.firstName || "",
        email: user.primaryEmailAddress?.emailAddress || "",
      }))
    }
  }, [isSignedIn, user])

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setErrorMessage("")
    setSuccessMessage("")

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          ...formData,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to submit review")
      }

      const newReview = await response.json()
      setReviews([newReview, ...reviews])
      setFormData({
        rating: 5,
        comment: "",
        customerName: user?.fullName || user?.firstName || "",
        email: user?.primaryEmailAddress?.emailAddress || "",
      })
      setSuccessMessage("Thank you! Your review has been posted.")
      setTimeout(() => setSuccessMessage(""), 3000)
    } catch (error) {
      setErrorMessage("Failed to submit review. Please try again.")
      console.error("[v0] Error submitting review:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const averageRating =
    reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : 0

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground"
            }`}
          />
        ))}
      </div>
    )
  }

  return (
    <section className="py-12 border-t">
      <div className="space-y-8">
        {/* Rating Summary */}
        <div className="space-y-4">
          <h2 className="text-2xl font-serif">Customer Reviews</h2>
          <div className="flex items-center gap-4">
            <div className="text-3xl font-serif">{averageRating}</div>
            <div className="space-y-2">
              {renderStars(Number(averageRating))}
              <p className="text-sm text-muted-foreground">{reviews.length} reviews</p>
            </div>
          </div>
        </div>

        {/* Reviews List */}
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No reviews yet. Be the first to review!</p>
          ) : (
            reviews.map((review, idx) => (
              <div key={idx} className="border rounded-lg p-4 space-y-3">
                <div className="flex flex-col gap-2">
                  <p className="text-xs text-muted-foreground">
                    Reviewed on {new Date(review.createdAt).toLocaleDateString()}
                  </p>
                  {renderStars(review.rating)}
                </div>
                <div className="text-sm text-foreground prose prose-invert max-w-none">
                  {Array.isArray(review.comment) ? (
                    <PortableText 
                      value={review.comment.map(block => {
                        if (typeof block === 'object' && block.children) {
                          return {
                            ...block,
                            children: block.children.map((child: any) => ({
                              ...child,
                              text: child.text ? sanitizeHtml(child.text) : child.text,
                            })),
                          }
                        }
                        return block
                      })}
                    />
                  ) : (
                    <p>{review.comment}</p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Review Form - Only for signed in users */}
        {isSignedIn ? (
          <form onSubmit={handleSubmitReview} className="space-y-4 bg-secondary/30 p-6 rounded-lg">
            <h3 className="font-semibold">Share Your Review</h3>

            {/* Hidden fields for user data - sent to backend but not visible to user */}
            <input type="hidden" value={formData.customerName} readOnly />
            <input type="hidden" value={formData.email} readOnly />

            <div className="space-y-2">
              <label className="text-sm font-medium">Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFormData({ ...formData, rating: star })}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-6 h-6 cursor-pointer ${
                        star <= formData.rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-muted-foreground"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Your Review</label>
              <textarea
                required
                placeholder="Share your thoughts about this product..."
                value={formData.comment}
                onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                maxLength={500}
                className="w-full px-4 py-2 border rounded-md bg-background text-foreground h-24 resize-none"
              />
              <p className="text-xs text-muted-foreground">{formData.comment.length}/500</p>
            </div>

            {successMessage && <p className="text-green-600 text-sm">{successMessage}</p>}
            {errorMessage && <p className="text-red-600 text-sm">{errorMessage}</p>}

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? "Posting..." : "Post Review"}
            </Button>
          </form>
        ) : (
          <div className="space-y-4 bg-secondary/30 p-6 rounded-lg text-center">
            <p className="text-muted-foreground">Sign in to share your review and help other customers!</p>
            <SignInButton mode="modal">
              <Button>Sign In to Review</Button>
            </SignInButton>
          </div>
        )}
      </div>
    </section>
  )
}

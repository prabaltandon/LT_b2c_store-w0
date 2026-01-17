import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server"
import { NextResponse, type NextRequest } from "next/server"

// Define protected routes that require authentication
const isProtectedRoute = createRouteMatcher(["/account(.*)", "/orders(.*)", "/wishlist(.*)"])

// Define public routes that don't need basic auth
const isPublicApiRoute = createRouteMatcher(["/api/webhooks(.*)"])

export default clerkMiddleware(async (auth, request: NextRequest) => {
  // Skip auth for webhook routes
  if (isPublicApiRoute(request)) {
    return NextResponse.next()
  }

  // Basic auth for dev domain
  const host = request.headers.get("host")
  if (host?.includes("dev.lagorithreads.co.in")) {
    const authHeader = request.headers.get("authorization")
    const username = process.env.BASIC_AUTH_USERNAME || "admin"
    const password = process.env.BASIC_AUTH_PASSWORD || "lagorithreads123"
    const credentials = Buffer.from(`${username}:${password}`).toString("base64")

    if (!authHeader || authHeader !== `Basic ${credentials}`) {
      return new NextResponse("Unauthorized", {
        status: 401,
        headers: {
          "WWW-Authenticate": 'Basic realm="Lagorithreads Dev"',
        },
      })
    }
  }

  // Protect routes that require authentication
  if (isProtectedRoute(request)) {
    await auth.protect()
  }

  return NextResponse.next()
})

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
}

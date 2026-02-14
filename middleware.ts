import { NextResponse, type NextRequest } from "next/server"

// Define public routes that don't need any auth
const isPublicApiRoute = (pathname: string) => pathname.startsWith("/api/webhooks")

// Define protected routes that require authentication
const isProtectedRoute = (pathname: string) => {
  return (
    pathname.startsWith("/account") ||
    pathname.startsWith("/orders") ||
    pathname.startsWith("/wishlist") ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/api/user") ||
    pathname.startsWith("/api/checkout")
  )
}

const isV0Preview = (host: string | null) => {
  return (
    host?.includes("vusercontent.net") ||
    host?.includes("v0.dev") ||
    host?.includes("localhost")
  )
}

// Only import Clerk if the key is available
const clerkEnabled = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY

async function handleWithClerk(request: NextRequest) {
  const { clerkMiddleware, createRouteMatcher } = await import("@clerk/nextjs/server")
  const isProtected = createRouteMatcher([
    "/account(.*)",
    "/orders(.*)",
    "/wishlist(.*)",
    "/checkout(.*)",
    "/api/user(.*)",
    "/api/checkout(.*)",
  ])

  return clerkMiddleware(async (auth, req) => {
    const host = req.headers.get("host")

    // Skip all auth for v0 preview
    if (isV0Preview(host)) {
      return NextResponse.next()
    }

    // Basic auth for dev domain
    if (host?.includes("dev.lagorithreads.co.in")) {
      const authHeader = req.headers.get("authorization")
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
    if (isProtected(req)) {
      await auth.protect()
    }

    return NextResponse.next()
  })(request, {} as any)
}

function handleWithoutClerk(request: NextRequest) {
  const host = request.headers.get("host")
  const pathname = request.nextUrl.pathname

  // Skip auth for webhook routes
  if (isPublicApiRoute(pathname)) {
    return NextResponse.next()
  }

  // Basic auth for dev domain (skip for v0 preview)
  if (host?.includes("dev.lagorithreads.co.in") && !isV0Preview(host)) {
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

  // Redirect protected routes to sign-in when Clerk is not available
  if (isProtectedRoute(pathname) && !isV0Preview(host)) {
    return NextResponse.redirect(new URL("/sign-in", request.url))
  }

  return NextResponse.next()
}

export default async function middleware(request: NextRequest) {
  const host = request.headers.get("host")
  const pathname = request.nextUrl.pathname

  // Always bypass everything for v0 preview
  if (isV0Preview(host)) {
    return NextResponse.next()
  }

  // Use Clerk middleware if enabled, otherwise use simple middleware
  if (clerkEnabled) {
    return handleWithClerk(request)
  }

  return handleWithoutClerk(request)
}

export const config = {
  matcher: [
    // Explicitly match protected routes
    "/account/:path*",
    "/orders/:path*",
    "/wishlist/:path*",
    "/checkout/:path*",
    "/api/user/:path*",
    "/api/checkout/:path*",
    "/api/webhooks/:path*",
    // Exclude all Next.js internals and static files
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
}

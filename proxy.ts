import { type NextRequest, NextResponse } from "next/server"

export function proxy(request: NextRequest) {
  // Only apply auth middleware to the dev deployment
  const host = request.headers.get("host")

  // Check if this is the dev domain
  if (host?.includes("dev.lagorithreads.co.in")) {
    // Get the authorization header
    const authHeader = request.headers.get("authorization")

    // Define credentials (change these to your desired username and password)
    const username = process.env.BASIC_AUTH_USERNAME || "admin"
    const password = process.env.BASIC_AUTH_PASSWORD || "lagorithreads123"
    const credentials = Buffer.from(`${username}:${password}`).toString("base64")

    // Check if authorization header exists and is correct
    if (!authHeader || authHeader !== `Basic ${credentials}`) {
      // Return 401 Unauthorized with a challenge
      return new NextResponse("Unauthorized", {
        status: 401,
        headers: {
          "WWW-Authenticate": 'Basic realm="Lagorithreads Dev"',
        },
      })
    }
  }

  // If not dev domain or auth is valid, proceed
  return NextResponse.next()
}

// Apply middleware to all routes
export const config = {
  matcher: ["/((?!_next|api|public).*)"],
}

import { NextResponse, type NextRequest } from 'next/server'

const isProtectedRoute = (pathname: string) => {
  return (
    pathname.startsWith('/account') ||
    pathname.startsWith('/orders') ||
    pathname.startsWith('/wishlist') ||
    pathname.startsWith('/checkout') ||
    pathname.startsWith('/api/user') ||
    pathname.startsWith('/api/checkout')
  )
}

const isPublicRoute = (pathname: string) => pathname.startsWith('/api/webhooks')

const isV0Preview = (host: string | null) => {
  return (
    host?.includes('vusercontent.net') ||
    host?.includes('v0.dev') ||
    host?.includes('localhost')
  )
}

const clerkEnabled = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY

export default async function middleware(request: NextRequest) {
  const host = request.headers.get('host')
  const pathname = request.nextUrl.pathname

  // Skip all auth for v0 preview
  if (isV0Preview(host)) {
    return NextResponse.next()
  }

  // Skip auth for public routes
  if (isPublicRoute(pathname)) {
    return NextResponse.next()
  }

  // If Clerk is enabled, use Clerk middleware
  if (clerkEnabled) {
    const { clerkMiddleware, createRouteMatcher } = await import('@clerk/nextjs/server')
    const isProtected = createRouteMatcher([
      '/account(.*)',
      '/orders(.*)',
      '/wishlist(.*)',
      '/checkout(.*)',
      '/api/user(.*)',
      '/api/checkout(.*)',
    ])

    return clerkMiddleware(async (auth, req) => {
      if (isProtected(req)) {
        await auth.protect()
      }
      return NextResponse.next()
    })(request, {} as any)
  }

  // Basic auth for dev domain (when Clerk is not available)
  if (host?.includes('dev.lagorithreads.co.in')) {
    const authHeader = request.headers.get('authorization')
    const username = process.env.BASIC_AUTH_USERNAME || 'admin'
    const password = process.env.BASIC_AUTH_PASSWORD || 'lagorithreads123'
    const credentials = Buffer.from(`${username}:${password}`).toString('base64')

    if (!authHeader || authHeader !== `Basic ${credentials}`) {
      return new NextResponse('Unauthorized', {
        status: 401,
        headers: {
          'WWW-Authenticate': 'Basic realm="Lagorithreads Dev"',
        },
      })
    }
  }

  // Redirect protected routes to sign-in when neither Clerk nor basic auth is available
  if (isProtectedRoute(pathname)) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
}

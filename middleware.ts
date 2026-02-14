import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

const isProtectedRoute = createRouteMatcher([
  '/account(.*)',
  '/orders(.*)',
  '/wishlist(.*)',
  '/checkout(.*)',
  '/api/user(.*)',
  '/api/checkout(.*)',
])

const isPublicRoute = createRouteMatcher(['/api/webhooks(.*)'])

const isV0Preview = (host: string | null) => {
  return (
    host?.includes('vusercontent.net') ||
    host?.includes('v0.dev') ||
    host?.includes('localhost')
  )
}

export default clerkMiddleware(async (auth, req) => {
  const host = req.headers.get('host')
  const pathname = req.nextUrl.pathname

  // Skip all auth for v0 preview
  if (isV0Preview(host)) {
    return NextResponse.next()
  }

  // Skip auth for public routes (webhooks)
  if (isPublicRoute(req)) {
    return NextResponse.next()
  }

  // Basic auth for dev domain
  if (host?.includes('dev.lagorithreads.co.in')) {
    const authHeader = req.headers.get('authorization')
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

  // Protect routes that require authentication
  if (isProtectedRoute(req)) {
    await auth.protect()
  }

  return NextResponse.next()
})

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
}

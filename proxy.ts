import crypto from 'crypto'
import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server'

const isPublicRoute = (pathname: string) =>
  pathname.startsWith('/api/webhooks') || pathname.startsWith('/api/checkout/cashfree/webhook')

const isV0Preview = (host: string | null) =>
  Boolean(host?.includes('vusercontent.net') || host?.includes('v0.dev'))

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  if (bufA.length !== bufB.length) {
    return false
  }
  return crypto.timingSafeEqual(bufA, bufB)
}

function checkDevBasicAuth(request: NextRequest): NextResponse | null {
  const hostname = (request.headers.get('host') || '').split(':')[0].toLowerCase()
  if (hostname !== 'dev.lagorithreads.co.in') {
    return null
  }

  const username = process.env.BASIC_AUTH_USERNAME
  const password = process.env.BASIC_AUTH_PASSWORD
  if (!username || !password) {
    return new NextResponse('Basic auth credentials not configured', { status: 503 })
  }

  const authHeader = request.headers.get('authorization') || ''
  const expected = `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`

  if (!safeCompare(authHeader, expected)) {
    return new NextResponse('Unauthorized', {
      status: 401,
      headers: {
        'WWW-Authenticate': 'Basic realm="Lagorithreads Dev"',
      },
    })
  }

  return null
}

async function runClerkProxy(request: NextRequest, event: NextFetchEvent) {
  const { clerkMiddleware, createRouteMatcher } = await import('@clerk/nextjs/server')
  const isProtectedPage = createRouteMatcher([
    '/account(.*)',
    '/orders(.*)',
    '/wishlist(.*)',
    '/checkout(.*)',
  ])
  const isProtectedApi = createRouteMatcher([
    '/api/user(.*)',
    '/api/checkout(.*)',
  ])

  return clerkMiddleware(async (auth, req) => {
    if (isProtectedApi(req)) {
      const { userId } = await auth()
      if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
      return NextResponse.next()
    }

    if (isProtectedPage(req)) {
      await auth.protect()
    }

    return NextResponse.next()
  })(request, event)
}

export async function proxy(request: NextRequest, event: NextFetchEvent) {
  const host = request.headers.get('host')
  const pathname = request.nextUrl.pathname

  if (isV0Preview(host) || isPublicRoute(pathname)) {
    return NextResponse.next()
  }

  const basicAuthResponse = checkDevBasicAuth(request)
  if (basicAuthResponse) {
    return basicAuthResponse
  }

  if (process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    try {
      return await runClerkProxy(request, event)
    } catch (error) {
      console.error('[PROXY] Clerk middleware error:', error)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
}

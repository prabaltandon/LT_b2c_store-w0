import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server'

const isPublicRoute = (pathname: string) =>
  pathname.startsWith('/api/webhooks') || pathname.startsWith('/api/checkout/cashfree/webhook')

const isV0Preview = (host: string | null) => {
  return (
    host?.includes('vusercontent.net') ||
    host?.includes('v0.dev')
  )
}

async function middlewareWithClerk(request: NextRequest, event: NextFetchEvent) {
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
    const host = req.headers.get('host')

    if (isV0Preview(host)) {
      return NextResponse.next()
    }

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

function middlewareWithoutClerk(request: NextRequest) {
  const host = request.headers.get('host')
  const pathname = request.nextUrl.pathname

  if (isV0Preview(host)) {
    return NextResponse.next()
  }

  if (isPublicRoute(pathname)) {
    return NextResponse.next()
  }

  if (host?.includes('dev.lagorithreads.co.in')) {
    const authHeader = request.headers.get('authorization')
    const username = process.env.BASIC_AUTH_USERNAME
    const password = process.env.BASIC_AUTH_PASSWORD

    if (!username || !password) {
      return new NextResponse('Basic auth credentials not configured', { status: 503 })
    }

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

  return NextResponse.next()
}

export default async function middleware(request: NextRequest, event: NextFetchEvent) {
  const clerkEnabled = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY

  if (clerkEnabled) {
    try {
      return await middlewareWithClerk(request, event)
    } catch (error) {
      console.error('[MIDDLEWARE] Clerk middleware error:', error)
      return middlewareWithoutClerk(request)
    }
  }

  return middlewareWithoutClerk(request)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
}

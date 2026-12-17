/**
 * Environment detection utilities for dev, UAT, and production.
 */

export type AppEnvironment = 'dev' | 'uat' | 'production'

export function normalizeAppEnvironment(value?: string | null): AppEnvironment | null {
  if (!value) return null
  const normalized = value.trim().toLowerCase()
  if (normalized === 'dev' || normalized === 'development' || normalized === 'local') {
    return 'dev'
  }
  if (normalized === 'uat' || normalized === 'staging' || normalized === 'preview') {
    return 'uat'
  }
  if (normalized === 'prod' || normalized === 'production') {
    return 'production'
  }
  return null
}

export function getEnvironment(): AppEnvironment {
  const explicit =
    normalizeAppEnvironment(process.env.NEXT_PUBLIC_APP_ENV) ||
    (typeof window === 'undefined' ? normalizeAppEnvironment(process.env.APP_ENV) : null)

  if (explicit) {
    return explicit
  }

  if (typeof window === 'undefined') {
    const host = process.env.VERCEL_URL || process.env.NEXT_PUBLIC_VERCEL_URL || ''
    if (host.includes('uat.lagorithreads')) return 'uat'
    if (host.includes('dev.lagorithreads') || host.includes('localhost')) return 'dev'

    const vercelEnv = normalizeAppEnvironment(process.env.VERCEL_ENV)
    if (vercelEnv) return vercelEnv

    return process.env.NODE_ENV === 'production' ? 'production' : 'dev'
  }

  const hostname = window.location.hostname
  if (hostname === 'lagorithreads.co.in' || hostname === 'www.lagorithreads.co.in' || hostname === 'lagorithreads.com' || hostname === 'www.lagorithreads.com') {
    return 'production'
  }
  if (hostname.includes('uat.') || hostname.includes('-uat.')) {
    return 'uat'
  }
  return 'dev'
}

export function isProduction(): boolean {
  return getEnvironment() === 'production'
}

export function isUAT(): boolean {
  return getEnvironment() === 'uat'
}

export function isDevelopment(): boolean {
  return getEnvironment() === 'dev'
}

import * as Sentry from '@sentry/nextjs/cloudflare'
import { normalizeAppEnvironment } from './lib/environment'
// @ts-ignore `.open-next/worker.js` is generated at build time by OpenNext
import handler from './.open-next/worker.js'

// Re-export OpenNext Durable Objects
// @ts-ignore `.open-next/worker.js` is generated at build time by OpenNext
export { DOQueueHandler, DOShardedTagCache } from './.open-next/worker.js'

const SENTRY_DSN =
  process.env.SENTRY_DSN ||
  process.env.NEXT_PUBLIC_SENTRY_DSN ||
  'https://16a42df96791a7879ae119fa47efbc09@o4512617188818944.ingest.us.sentry.io/4512617195700224'

export default Sentry.withSentry(
  (env: Record<string, unknown>) => {
    const resolvedEnv =
      normalizeAppEnvironment(typeof env?.NEXT_PUBLIC_APP_ENV === 'string' ? env.NEXT_PUBLIC_APP_ENV : null) ||
      normalizeAppEnvironment(typeof env?.APP_ENV === 'string' ? env.APP_ENV : null) ||
      normalizeAppEnvironment(typeof env?.NEXTJS_ENV === 'string' ? env.NEXTJS_ENV : null) ||
      (process.env.NODE_ENV === 'development' ? 'dev' : 'production')

    return {
      dsn:
        (typeof env?.SENTRY_DSN === 'string' && env.SENTRY_DSN) ||
        (typeof env?.NEXT_PUBLIC_SENTRY_DSN === 'string' && env.NEXT_PUBLIC_SENTRY_DSN) ||
        SENTRY_DSN,
      environment: resolvedEnv,
      tracesSampleRate: resolvedEnv === 'dev' ? 1.0 : resolvedEnv === 'uat' ? 0.5 : 0.1,
    }
  },
  handler
)

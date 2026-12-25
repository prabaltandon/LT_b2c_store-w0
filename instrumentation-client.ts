import * as Sentry from '@sentry/nextjs'
import { getEnvironment } from '@/lib/environment'

const SENTRY_DSN =
  process.env.NEXT_PUBLIC_SENTRY_DSN ||
  'https://16a42df96791a7879ae119fa47efbc09@o4512617188818944.ingest.us.sentry.io/4512617195700224'

const environment = getEnvironment()

Sentry.init({
  dsn: SENTRY_DSN,
  environment,

  // 100% traces in dev, 50% in UAT, 10% in production
  tracesSampleRate: environment === 'dev' ? 1.0 : environment === 'uat' ? 0.5 : 0.1,

  integrations: [
    Sentry.replayIntegration(),
    Sentry.feedbackIntegration({
      colorScheme: 'system',
    }),
  ],

  replaysSessionSampleRate: environment === 'dev' ? 1.0 : environment === 'uat' ? 0.25 : 0.1,
  replaysOnErrorSampleRate: 1.0,
})

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart

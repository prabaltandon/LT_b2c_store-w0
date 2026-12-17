import * as Sentry from '@sentry/nextjs'
import { getEnvironment } from '@/lib/environment'

const SENTRY_DSN =
  process.env.SENTRY_DSN ||
  process.env.NEXT_PUBLIC_SENTRY_DSN ||
  'https://16a42df96791a7879ae119fa47efbc09@o4512617188818944.ingest.us.sentry.io/4512617195700224'

const environment = getEnvironment()

Sentry.init({
  dsn: SENTRY_DSN,
  environment,
  tracesSampleRate: environment === 'dev' ? 1.0 : environment === 'uat' ? 0.5 : 0.1,
})

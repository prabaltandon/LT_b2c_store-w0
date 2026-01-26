# Environment Configuration Checklist - B2C Clothing Website

## Current Status

Your application is properly configured with environment-specific variables across production and development. Here's the complete breakdown:

## 1. CLERK AUTHENTICATION

### Required Variables:
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` - Client-side publishable key (prefixed with `pk_test_` or `pk_live_`)
- `CLERK_SECRET_KEY` - Server-side secret key (prefixed with `sk_test_` or `sk_live_`)
- `CLERK_WEBHOOK_SECRET` - Webhook signing secret

### Configuration by Environment:

| Environment | Domain | CLERK Keys Status | Expected Prefix |
|------------|--------|-----------------|-----------------|
| **Production** | lagorithreads.co.in | ✅ SET | `pk_live_`, `sk_live_` |
| **Development** | dev.lagorithreads.co.in | ✅ SET | `pk_test_`, `sk_test_` |
| **Localhost** | localhost:3000 | ✅ SET (.env.local) | `pk_test_`, `sk_test_` |
| **v0 Preview** | vusercontent.net | ✅ SET | Any (preview only) |

### Webhook Configuration:
- **Production Endpoint**: `https://lagorithreads.co.in/api/webhooks/clerk`
- **Development Endpoint**: `https://dev.lagorithreads.co.in/api/webhooks/clerk`
- **Events to Subscribe**: `user.created`, `user.updated`, `user.deleted`
- **Webhook Secret**: Stored in `CLERK_WEBHOOK_SECRET` environment variable

### Clerk Allowed Origins (Configure in Clerk Dashboard):
- Production: `https://lagorithreads.co.in`
- Development: `https://dev.lagorithreads.co.in` + `http://localhost:3000`

## 2. SANITY CMS

### Required Variables:
- `NEXT_PUBLIC_SANITY_PROJECT_ID` - Your Sanity project ID (same across all environments)
- `NEXT_PUBLIC_SANITY_DATASET` - Dataset name (differs by environment)
- `NEXT_PUBLIC_SANITY_API_VERSION` - API version (same across all environments)
- `SANITY_API_READ_TOKEN` - Read token (same across all environments)
- `SANITY_API_WRITE_TOKEN` - Write token for server-side operations

### Configuration by Environment:

| Environment | Dataset | Variables |
|------------|---------|-----------|
| **Production** | `production` | `NEXT_PUBLIC_SANITY_DATASET=production` |
| **Development** | `development` | `NEXT_PUBLIC_SANITY_DATASET=development` |
| **Localhost** | `development` | `NEXT_PUBLIC_SANITY_DATASET=development` (.env.local) |

### Datasets Status:
- ✅ Production dataset created in Sanity
- ✅ Development dataset created in Sanity
- ✅ Data migrated from production to development for testing

### API Tokens:
- Read token can read from both datasets
- Write token can write to both datasets
- Tokens are environment-agnostic (same token for both prod/dev)

## 3. STRIPE PAYMENTS

### Required Variables (When Implemented):
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` - Public key for client-side payments
- `STRIPE_SECRET_KEY` - Secret key for server-side operations

### Configuration:
- Different keys needed for production vs. test mode
- Set in Vercel Vars with appropriate environment selection

## 4. BASIC AUTH (Development Only)

### Required Variables:
- `BASIC_AUTH_USERNAME` - Username for dev.lagorithreads.co.in
- `BASIC_AUTH_PASSWORD` - Password for dev.lagorithreads.co.in

### Applied to:
- Development domain only: `dev.lagorithreads.co.in`
- Bypassed for v0 preview environments
- Bypassed for production domain

## 5. HOW ENVIRONMENT DETECTION WORKS

### Detection Priority (Server-side):
1. Check `VERCEL_ENV` environment variable
2. Check `VERCEL_URL` domain for production/dev indicators
3. Fall back to `NODE_ENV`

### Detection Priority (Client-side):
1. Check `window.location.hostname`
2. Match against known domains
3. Default to development if unknown

### Current Implementation:
\`\`\`javascript
// Production Detection
if (VERCEL_ENV === "production" && !VERCEL_URL.includes("dev.")) {
  // Use production dataset and keys
}

// Development Detection  
if (VERCEL_ENV === "preview" || VERCEL_URL.includes("dev.") || NODE_ENV === "development") {
  // Use development dataset and keys
}

// v0 Preview Detection
if (VERCEL_URL.includes("vusercontent.net") || VERCEL_URL.includes("v0.dev")) {
  // Skip network requests, use fallback configuration
}
\`\`\`

## 6. VERCEL DEPLOYMENT SETUP

### For Production (lagorithreads.co.in):
Add these in Vercel Project Settings → Environment Variables → **Production** environment:

\`\`\`
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_xxxxx
CLERK_SECRET_KEY=sk_live_xxxxx
CLERK_WEBHOOK_SECRET=whsec_xxxxx
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_PROJECT_ID=xxxxx
SANITY_API_READ_TOKEN=skxxxxx
SANITY_API_WRITE_TOKEN=skxxxxx
STRIPE_PUBLISHABLE_KEY=pk_live_xxxxx
STRIPE_SECRET_KEY=sk_live_xxxxx
\`\`\`

### For Development/Preview (dev.lagorithreads.co.in):
Add these in Vercel Project Settings → Environment Variables → **Preview** environment:

\`\`\`
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
CLERK_SECRET_KEY=sk_test_xxxxx
CLERK_WEBHOOK_SECRET=whsec_test_xxxxx
NEXT_PUBLIC_SANITY_DATASET=development
NEXT_PUBLIC_SANITY_PROJECT_ID=xxxxx
SANITY_API_READ_TOKEN=skxxxxx
SANITY_API_WRITE_TOKEN=skxxxxx
BASIC_AUTH_USERNAME=admin
BASIC_AUTH_PASSWORD=lagorithreads123
STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
STRIPE_SECRET_KEY=sk_test_xxxxx
\`\`\`

### For Localhost Development:
Create `.env.local` file in project root:

\`\`\`
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
CLERK_SECRET_KEY=sk_test_xxxxx
CLERK_WEBHOOK_SECRET=whsec_test_xxxxx
NEXT_PUBLIC_SANITY_DATASET=development
NEXT_PUBLIC_SANITY_PROJECT_ID=xxxxx
SANITY_API_READ_TOKEN=skxxxxx
SANITY_API_WRITE_TOKEN=skxxxxx
BASIC_AUTH_USERNAME=admin
BASIC_AUTH_PASSWORD=lagorithreads123
\`\`\`

## 7. CONFIGURATION FILES

### Key Files Using Environment Variables:
- `/app/layout.tsx` - Clerk initialization with environment detection
- `/sanity/env.ts` - Sanity dataset and project configuration
- `/lib/environment.ts` - Environment detection utilities
- `/proxy.ts` - Middleware for auth and environment-specific routing
- `/app/api/webhooks/clerk/route.ts` - Webhook signature verification

## 8. VERIFICATION STEPS

### To verify correct configuration in terminal logs:

1. **Check Environment Detection** (from console):
   \`\`\`
   [v0] ===== ENVIRONMENT CONFIGURATION =====
   [v0]   isProduction: true/false
   [v0]   isDevelopment: true/false
   [v0]   isV0Preview: true/false
   [v0] ===== END ENVIRONMENT CONFIGURATION =====
   \`\`\`

2. **Check Clerk Keys** (from console):
   \`\`\`
   [v0] Clerk Configuration:
   [v0]   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: SET
   [v0]   CLERK_SECRET_KEY: SET
   [v0]   CLERK_WEBHOOK_SECRET: SET
   \`\`\`

3. **Check Sanity Configuration** (from console):
   \`\`\`
   [v0] Sanity Configuration:
   [v0]   NEXT_PUBLIC_SANITY_PROJECT_ID: SET
   [v0]   NEXT_PUBLIC_SANITY_DATASET: production/development
   [v0]   SANITY_API_READ_TOKEN: SET
   [v0]   SANITY_API_WRITE_TOKEN: SET
   \`\`\`

## 9. TROUBLESHOOTING

### Issue: "Origin header missing" Clerk Error
- **Cause**: Occurs in v0 preview environment
- **Solution**: Enabled `skipNetworkRequest` and `dangerousAllowInsecureRequestUrl` for preview
- **Status**: ✅ Fixed

### Issue: Wrong dataset being used
- **Cause**: Environment variable not set or environment detection failed
- **Solution**: Check `NEXT_PUBLIC_SANITY_DATASET` is explicitly set per environment
- **Verification**: Look for `NEXT_PUBLIC_SANITY_DATASET: production/development` in logs

### Issue: Clerk keys from wrong environment
- **Cause**: Keys mixed between test and live environments
- **Solution**: Verify keys start with correct prefix (`pk_test_`/`sk_test_` for dev, `pk_live_`/`sk_live_` for prod)
- **Verification**: Check console logs show correct key status

## 10. SUMMARY

✅ **Configuration Status: CORRECT**

Your application is properly configured with:
- Separate Clerk applications for production and development
- Separate Sanity datasets for production and development
- Proper environment detection across all environments
- Webhook configuration for user synchronization
- Special handling for v0 preview environments
- Basic auth protection for development domain

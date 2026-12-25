import { test as base, Page } from '@playwright/test'

export type AuthFixture = {
  authenticatedPage: Page
  guestPage: Page
}

export const test = base.extend<AuthFixture>({
  authenticatedPage: async ({ page }, use) => {
    // Set up authenticated user session
    // This would typically involve setting auth cookies or tokens
    await page.context().addCookies([
      {
        name: '__session',
        value: 'authenticated_session_token',
        domain: new URL(page.url()).hostname,
        path: '/',
        httpOnly: true,
        secure: false,
        sameSite: 'Lax',
      },
    ])

    // Navigate to home to establish session
    await page.goto('/')
    await use(page)
  },

  guestPage: async ({ page }, use) => {
    // Guest user - no authentication
    await page.goto('/')
    await use(page)
  },
})

export { expect } from '@playwright/test'

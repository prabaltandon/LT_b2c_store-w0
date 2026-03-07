import { Page, expect } from '@playwright/test'

export class TestUtils {
  // Authentication utilities
  static async mockAuthUser(page: Page, userId: string, email: string) {
    await page.evaluate(
      ({ uid, userEmail }) => {
        localStorage.setItem(
          '__clerk_db_jwt',
          JSON.stringify({
            exp: Math.floor(Date.now() / 1000) + 86400,
            sub: uid,
            email: userEmail,
          })
        )
      },
      { uid: userId, userEmail: email }
    )
  }

  // Wait for element utilities
  static async waitForElement(page: Page, selector: string, timeout = 5000) {
    await page.waitForSelector(selector, { timeout })
    await page.locator(selector).first().waitFor({ state: 'visible' })
  }

  // Form utilities
  static async fillForm(page: Page, fields: Record<string, string>) {
    for (const [selector, value] of Object.entries(fields)) {
      await page.fill(selector, value)
    }
  }

  // Navigation utilities
  static async navigateAndWait(page: Page, url: string) {
    await page.goto(url)
    await page.waitForLoadState('networkidle')
  }

  // API utilities
  static async interceptAPI(page: Page, urlPattern: string | RegExp) {
    return page.waitForResponse((response) => {
      if (typeof urlPattern === 'string') {
        return response.url().includes(urlPattern)
      }
      return urlPattern.test(response.url())
    })
  }

  // Assertion utilities
  static async expectElementText(page: Page, selector: string, text: string) {
    const element = page.locator(selector)
    await expect(element).toContainText(text)
  }

  static async expectElementVisible(page: Page, selector: string) {
    await expect(page.locator(selector)).toBeVisible()
  }

  static async expectElementHidden(page: Page, selector: string) {
    await expect(page.locator(selector)).toBeHidden()
  }

  // Dialog utilities
  static async handleDialog(page: Page, action: 'accept' | 'dismiss' = 'accept') {
    page.once('dialog', (dialog) => {
      if (action === 'accept') {
        dialog.accept()
      } else {
        dialog.dismiss()
      }
    })
  }
}

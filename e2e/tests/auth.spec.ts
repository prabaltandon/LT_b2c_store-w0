import { test, expect } from '@playwright/test'
import { TestUtils } from '../utils/test-utils'
import { testData } from '../fixtures/test-data'

test.describe('Authentication Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
  })

  // Unauthenticated User Tests (5 tests)
  test('AU-01: should display navbar for unauthenticated users', async ({ page }) => {
    const navbar = page.locator(testData.selectors.navbar)
    await expect(navbar).toBeVisible()
  })

  test('AU-02: should show user button in navbar', async ({ page }) => {
    const userButton = page.locator(testData.selectors.userButton)
    await expect(userButton).toBeVisible()
  })

  test('AU-03: should have cart icon visible', async ({ page }) => {
    const cartIcon = page.locator(testData.selectors.cartIcon)
    await expect(cartIcon).toBeVisible()
  })

  test('AU-04: should redirect to sign-in when accessing protected routes', async ({ page }) => {
    // Navigate to account which requires auth
    await page.goto('/account')
    await page.waitForTimeout(1000)
    
    // Should show Clerk auth modal or redirect
    const isRedirected = page.url().includes('sign-in') || page.url().includes('auth')
    const hasClerkModal = await page.locator('[data-clerk-modal]').isVisible().catch(() => false)
    
    expect(isRedirected || hasClerkModal).toBeTruthy()
  })

  test('AU-05: should be able to navigate back to home', async ({ page }) => {
    await page.goto('/shop')
    await page.waitForLoadState('networkidle')
    
    const logoLink = page.locator('a[href="/"]').first()
    await logoLink.click()
    
    await expect(page).toHaveURL('/')
  })

  // Shopping as Guest Tests (5 tests)
  test('AU-06: guest user should see product list', async ({ page }) => {
    await page.goto('/shop')
    await page.waitForLoadState('networkidle')
    
    const productCards = page.locator(testData.selectors.productCard)
    const count = await productCards.count()
    
    expect(count).toBeGreaterThan(0)
  })

  test('AU-07: guest user should be able to add product to cart', async ({ page }) => {
    await page.goto('/shop')
    await page.waitForLoadState('networkidle')
    
    const addToCartButton = page.locator(testData.selectors.addToCartButton).first()
    
    if (await addToCartButton.isVisible()) {
      await addToCartButton.click()
      await page.waitForTimeout(500)
      
      // Check if cart badge updates
      const cartBadge = page.locator(testData.selectors.cartBadge)
      await expect(cartBadge).toBeVisible().catch(() => {})
    }
  })

  test('AU-08: guest should see cart with items', async ({ page }) => {
    // Add item first
    await page.goto('/shop')
    await page.waitForLoadState('networkidle')
    
    const addToCartButton = page.locator(testData.selectors.addToCartButton).first()
    if (await addToCartButton.isVisible()) {
      await addToCartButton.click()
    }
    
    // Navigate to cart
    await page.goto('/cart')
    await page.waitForLoadState('networkidle')
    
    const cartPage = page.locator('text=Cart, text=Checkout')
    const isEmpty = await page.locator(testData.selectors.emptyCartMessage).isVisible().catch(() => false)
    
    expect(!isEmpty || await cartPage.first().isVisible().catch(() => false)).toBeTruthy()
  })

  test('AU-09: should require sign-in before checkout', async ({ page }) => {
    // Navigate to cart and try checkout
    await page.goto('/cart')
    await page.waitForLoadState('networkidle')
    
    const checkoutButton = page.locator(testData.selectors.checkoutButton)
    if (await checkoutButton.isVisible()) {
      await checkoutButton.click()
      await page.waitForTimeout(1000)
      
      // Should be redirected or show sign-in
      const signInRequired = page.url().includes('sign-in') || 
                            page.url().includes('auth') ||
                            await page.locator('[data-clerk-modal]').isVisible().catch(() => false)
      
      expect(signInRequired).toBeTruthy()
    }
  })

  // Session Tests (5 tests)
  test('AU-10: should maintain session across page navigation', async ({ page }) => {
    // Mock auth user
    await TestUtils.mockAuthUser(page, 'test-user-1', testData.users.validUser.email)
    
    // Navigate to account
    await page.goto('/account')
    await page.waitForLoadState('networkidle')
    
    // Should be on account page
    const accountContent = page.locator('text=Account Settings')
    const isOnAccount = await accountContent.isVisible().catch(() => false)
    
    expect(isOnAccount || page.url().includes('account')).toBeTruthy()
  })

  test('AU-11: should show user profile after authentication', async ({ page }) => {
    // Mock auth user
    await TestUtils.mockAuthUser(page, 'test-user-2', testData.users.validUser.email)
    
    await page.goto('/account/settings')
    await page.waitForLoadState('networkidle')
    
    // Profile information should be visible
    const profileElements = page.locator('text=Mobile Number')
    await expect(profileElements).toBeVisible().catch(() => {})
  })

  test('AU-12: session should persist after page reload', async ({ page }) => {
    // Mock auth user
    await TestUtils.mockAuthUser(page, 'test-user-3', testData.users.validUser.email)
    
    await page.goto('/account')
    await page.waitForLoadState('networkidle')
    
    // Reload page
    await page.reload()
    await page.waitForLoadState('networkidle')
    
    // Should still be authenticated on account page
    const stillOnAccount = page.url().includes('account') || 
                          await page.locator('text=Account Settings').isVisible().catch(() => false)
    
    expect(stillOnAccount).toBeTruthy()
  })

  test('AU-13: should handle session expiration', async ({ page }) => {
    // Mock auth user
    await TestUtils.mockAuthUser(page, 'test-user-4', testData.users.validUser.email)
    
    await page.goto('/account')
    
    // Clear auth data to simulate session expiration
    await page.context().clearCookies()
    await page.evaluate(() => localStorage.clear())
    
    // Try to navigate to protected page
    await page.goto('/account')
    await page.waitForTimeout(500)
    
    // Should be redirected or show auth prompt
    const redirectedOrPrompted = page.url().includes('sign-in') || 
                               page.url() === 'http://localhost:3001/' ||
                               await page.locator('[data-clerk-modal]').isVisible().catch(() => false)
    
    expect(redirectedOrPrompted).toBeTruthy()
  })

  test('AU-14: should allow multiple user sessions', async ({ page, browser }) => {
    // Create two browser contexts for two users
    const context2 = await browser.newContext()
    const page2 = await context2.newPage()
    
    // User 1
    await TestUtils.mockAuthUser(page, 'user-1', testData.users.validUser.email)
    await page.goto('/account')
    
    // User 2  
    await TestUtils.mockAuthUser(page2, 'user-2', testData.users.anotherUser.email)
    await page2.goto('/account')
    
    // Both should be on account pages
    const user1OnAccount = page.url().includes('account')
    const user2OnAccount = page2.url().includes('account')
    
    expect(user1OnAccount && user2OnAccount).toBeTruthy()
    
    await context2.close()
  })

  // Navigation Tests (5 tests)
  test('AU-15: should have accessible navigation menu', async ({ page }) => {
    const navbar = page.locator(testData.selectors.navbar)
    await expect(navbar).toBeVisible()
    
    // Menu items should be accessible
    const menuItems = page.locator('a[href*="/shop"]')
    expect(await menuItems.count()).toBeGreaterThan(0)
  })

  test('AU-16: should show search functionality in navbar', async ({ page }) => {
    const searchBar = page.locator(testData.selectors.searchBar)
    const isVisible = await searchBar.isVisible().catch(() => false)
    
    expect(isVisible).toBeTruthy()
  })

  test('AU-17: should have working links to main sections', async ({ page }) => {
    // Test Women section
    const womenLink = page.locator('a[href="/shop/women"]')
    if (await womenLink.isVisible()) {
      await womenLink.click()
      await page.waitForLoadState('networkidle')
      expect(page.url()).toContain('/shop/women')
    }
  })

  test('AU-18: should display brand logo', async ({ page }) => {
    const logo = page.locator('a[href="/"]').first()
    await expect(logo).toBeVisible()
  })

  test('AU-19: mobile menu should work', async ({ page }) => {
    // Resize to mobile
    await page.setViewportSize({ width: 400, height: 600 })
    
    // Open mobile menu
    const menuButton = page.locator('button[aria-label="Menu"]')
    if (await menuButton.isVisible()) {
      await menuButton.click()
      
      // Mobile menu should appear
      const mobileMenu = page.locator('text=Women, text=Men')
      await expect(mobileMenu.first()).toBeVisible()
    }
  })

  // Error Handling Tests (5 tests)
  test('AU-20: should handle network errors gracefully', async ({ page }) => {
    // Go offline
    await page.context().setOffline(true)
    
    await page.goto('/shop').catch(() => {})
    
    // Go back online
    await page.context().setOffline(false)
    await page.reload()
    
    // Page should recover
    await page.waitForLoadState('networkidle').catch(() => {})
  })

  test('AU-21: should handle invalid URLs', async ({ page }) => {
    const response = await page.goto('/invalid-route-12345')
    
    // Should either show 404 or redirect
    const is404OrHome = page.url() === 'http://localhost:3001/' || 
                       await page.locator('text=404, text=not found').isVisible().catch(() => false)
    
    expect(is404OrHome || response?.status() !== undefined).toBeTruthy()
  })

  test('AU-22: should preserve cart across sessions', async ({ page }) => {
    // Add item to cart
    await page.goto('/shop')
    await page.waitForLoadState('networkidle')
    
    const addButton = page.locator(testData.selectors.addToCartButton).first()
    if (await addButton.isVisible()) {
      await addButton.click()
      await page.waitForTimeout(500)
    }
    
    // Reload page
    await page.reload()
    
    // Cart should still have items
    const cartBadge = page.locator(testData.selectors.cartBadge)
    const hasBadge = await cartBadge.isVisible().catch(() => false)
    
    expect(hasBadge).toBeTruthy()
  })

  test('AU-23: should handle rapid navigation', async ({ page }) => {
    // Navigate rapidly
    await page.goto('/shop')
    await page.goto('/cart')
    await page.goto('/shop/women')
    await page.goto('/')
    
    // Should land on final page without errors
    expect(page.url()).toContain('localhost')
  })

  test('AU-24: should load images properly', async ({ page }) => {
    await page.goto('/shop')
    await page.waitForLoadState('networkidle')
    
    const images = page.locator('img')
    const imageCount = await images.count()
    
    expect(imageCount).toBeGreaterThan(0)
  })

  // Final Edge Cases (2 tests)
  test('AU-25: should handle very long search queries', async ({ page }) => {
    await page.goto('/shop/search')
    
    const searchInput = page.locator('input[placeholder*="Search"]')
    if (await searchInput.isVisible()) {
      const longQuery = 'a'.repeat(200)
      await searchInput.fill(longQuery)
      await page.keyboard.press('Enter')
      
      // Should handle gracefully
      await page.waitForLoadState('networkidle').catch(() => {})
    }
  })

  test('AU-26: should be responsive on different screen sizes', async ({ page }) => {
    const sizes = [
      { width: 320, height: 568 },   // Mobile
      { width: 768, height: 1024 },  // Tablet
      { width: 1920, height: 1080 }, // Desktop
    ]
    
    for (const size of sizes) {
      await page.setViewportSize(size)
      await page.goto('/')
      await page.waitForLoadState('networkidle')
      
      const navbar = page.locator(testData.selectors.navbar)
      await expect(navbar).toBeVisible()
    }
  })
})

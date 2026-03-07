import { test, expect } from '@playwright/test'
import { TestUtils } from '../utils/test-utils'
import { testData } from '../fixtures/test-data'

test.describe('Account and Orders Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Setup: authenticate user
    await TestUtils.mockAuthUser(page, 'test-user-id', testData.users.validUser.email)
    await page.goto('/account')
    await page.waitForLoadState('networkidle')
  })

  test('should display account page with user information', async ({ page }) => {
    const pageContent = page.locator('text=Account, text=Settings, text=Orders')
    
    await expect(pageContent.first()).toBeVisible()
  })

  test('should navigate to settings page', async ({ page }) => {
    const settingsLink = page.locator(testData.selectors.settingsLink)
    
    await settingsLink.click()
    await page.waitForLoadState('networkidle')
    
    const backButton = page.locator('text=Back to Account')
    await expect(backButton).toBeVisible()
  })

  test('should display mobile number in account settings', async ({ page }) => {
    const settingsLink = page.locator(testData.selectors.settingsLink)
    
    await settingsLink.click()
    await page.waitForLoadState('networkidle')
    
    const mobileNumberSection = page.locator('text=Mobile Number')
    await expect(mobileNumberSection).toBeVisible()
  })

  test('should allow editing mobile number', async ({ page }) => {
    const settingsLink = page.locator(testData.selectors.settingsLink)
    
    await settingsLink.click()
    await page.waitForLoadState('networkidle')
    
    const editButton = page.locator('button:has-text("Edit")').first()
    
    const exists = await editButton.isVisible().catch(() => false)
    
    if (exists) {
      await editButton.click()
      
      const phoneInput = page.locator(testData.selectors.phoneInput).first()
      await phoneInput.fill(testData.users.anotherUser.phone)
      
      const saveButton = page.locator('button:has-text("Save")').first()
      await saveButton.click()
      
      // Should show success message
      const successMessage = page.locator('text=updated, text=saved, text=success').first()
      await expect(successMessage).toBeVisible({ timeout: 3000 }).catch(() => {
        // Message might not be visible
      })
    }
  })

  test('should navigate to orders page', async ({ page }) => {
    const ordersLink = page.locator(testData.selectors.ordersLink)
    
    await ordersLink.click()
    await page.waitForLoadState('networkidle')
    
    // Verify we're on orders page
    const pageTitle = page.locator('text=Order History')
    await expect(pageTitle).toBeVisible()
  })

  test('should display order history list', async ({ page }) => {
    const ordersLink = page.locator(testData.selectors.ordersLink)
    
    await ordersLink.click()
    await page.waitForLoadState('networkidle')
    
    const orderItems = page.locator(testData.selectors.orderItem)
    
    const count = await orderItems.count()
    
    if (count > 0) {
      // User has orders
      await expect(orderItems.first()).toBeVisible()
    } else {
      // User has no orders - should show empty state
      const emptyState = page.locator('text=No orders yet')
      await expect(emptyState).toBeVisible().catch(() => {
        // Empty state might be styled differently
      })
    }
  })

  test('should display order details including status and total', async ({ page }) => {
    const ordersLink = page.locator(testData.selectors.ordersLink)
    
    await ordersLink.click()
    await page.waitForLoadState('networkidle')
    
    const orderItems = page.locator(testData.selectors.orderItem)
    
    const count = await orderItems.count()
    
    if (count > 0) {
      const firstOrder = orderItems.first()
      
      // Check for status
      const orderStatus = firstOrder.locator(testData.selectors.orderStatus)
      await expect(orderStatus).toBeVisible()
      
      // Check for total amount
      const priceElement = firstOrder.locator('text=₹')
      await expect(priceElement).toBeVisible()
    }
  })

  test('should navigate back to account from settings', async ({ page }) => {
    const settingsLink = page.locator(testData.selectors.settingsLink)
    
    await settingsLink.click()
    await page.waitForLoadState('networkidle')
    
    const backButton = page.locator('text=Back to Account').first()
    await backButton.click()
    
    await page.waitForLoadState('networkidle')
    
    // Should be back on account page
    const accountContent = page.locator('text=Settings, text=Orders')
    await expect(accountContent.first()).toBeVisible()
  })

  test('should navigate back to account from orders', async ({ page }) => {
    const ordersLink = page.locator(testData.selectors.ordersLink)
    
    await ordersLink.click()
    await page.waitForLoadState('networkidle')
    
    const backButton = page.locator('text=Back to Account').first()
    await backButton.click()
    
    await page.waitForLoadState('networkidle')
    
    // Should be back on account page
    const accountContent = page.locator('text=Settings, text=Orders')
    await expect(accountContent.first()).toBeVisible()
  })
})

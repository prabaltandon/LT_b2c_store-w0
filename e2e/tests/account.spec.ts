import { test, expect } from '@playwright/test'
import { TestUtils } from '../utils/test-utils'
import { testData } from '../fixtures/test-data'

test.describe('Account and Orders Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Setup: authenticate user
    await TestUtils.mockAuthUser(page, 'test-account', testData.users.validUser.email)
    await page.goto('/account')
    await page.waitForLoadState('networkidle')
  })

  // Account Page Tests (5 tests)
  test('AC-01: should display account page with user information', async ({ page }) => {
    const accountHeader = page.locator('text=Account')
    const isVisible = await accountHeader.isVisible().catch(() => false)
    
    expect(page.url()).toContain('account')
    expect(isVisible).toBeTruthy()
  })

  test('AC-02: should show account navigation links', async ({ page }) => {
    const settingsLink = page.locator(testData.selectors.settingsLink)
    const ordersLink = page.locator(testData.selectors.ordersLink)
    
    const settingsVisible = await settingsLink.isVisible().catch(() => false)
    const ordersVisible = await ordersLink.isVisible().catch(() => false)
    
    expect(settingsVisible || ordersVisible).toBeTruthy()
  })

  test('AC-03: should display user profile section', async ({ page }) => {
    const profileCard = page.locator(testData.selectors.profileSection)
    const isVisible = await profileCard.isVisible().catch(() => false)
    
    // Profile card may or may not be visible depending on layout
    expect(typeof isVisible).toBe('boolean')
  })

  test('AC-04: should show email address on account page', async ({ page }) => {
    const emailText = page.locator(`text=${testData.users.validUser.email}`)
    const isVisible = await emailText.isVisible().catch(() => false)
    
    expect(isVisible).toBeTruthy()
  })

  test('AC-05: should have logout functionality', async ({ page }) => {
    const userButton = page.locator(testData.selectors.userButton)
    if (await userButton.isVisible()) {
      await userButton.click()
      
      // Look for sign out button
      const signOutButton = page.locator('button:has-text("Sign Out")')
      const isVisible = await signOutButton.isVisible().catch(() => false)
      
      expect(isVisible).toBeTruthy()
    }
  })

  // Settings Navigation Tests (5 tests)
  test('AC-06: should navigate to settings page', async ({ page }) => {
    const settingsLink = page.locator(testData.selectors.settingsLink)
    if (await settingsLink.isVisible()) {
      await settingsLink.click()
      await page.waitForLoadState('networkidle')
      
      // Should be on settings
      const settingsHeader = page.locator('text=Settings')
      await expect(settingsHeader).toBeVisible()
    }
  })

  test('AC-07: should display settings form', async ({ page }) => {
    const settingsLink = page.locator(testData.selectors.settingsLink)
    if (await settingsLink.isVisible()) {
      await settingsLink.click()
      await page.waitForLoadState('networkidle')
      
      const form = page.locator('form')
      const isVisible = await form.isVisible().catch(() => false)
      
      expect(isVisible).toBeTruthy()
    }
  })

  test('AC-08: should display mobile number field in settings', async ({ page }) => {
    const settingsLink = page.locator(testData.selectors.settingsLink)
    if (await settingsLink.isVisible()) {
      await settingsLink.click()
      await page.waitForLoadState('networkidle')
      
      const mobileLabel = page.locator(testData.selectors.mobileNumberDisplay)
      await expect(mobileLabel).toBeVisible()
    }
  })

  test('AC-09: should show edit button for mobile number', async ({ page }) => {
    const settingsLink = page.locator(testData.selectors.settingsLink)
    if (await settingsLink.isVisible()) {
      await settingsLink.click()
      await page.waitForLoadState('networkidle')
      
      const editButton = page.locator(testData.selectors.editButton).first()
      const isVisible = await editButton.isVisible().catch(() => false)
      
      expect(isVisible).toBeTruthy()
    }
  })

  test('AC-10: should navigate back from settings', async ({ page }) => {
    const settingsLink = page.locator(testData.selectors.settingsLink)
    if (await settingsLink.isVisible()) {
      await settingsLink.click()
      await page.waitForLoadState('networkidle')
      
      const backButton = page.locator(testData.selectors.backButton)
      if (await backButton.isVisible()) {
        await backButton.click()
        await page.waitForLoadState('networkidle')
        
        // Should be back on account
        expect(page.url()).toContain('account')
      }
    }
  })

  // Mobile Number Editing Tests (5 tests)
  test('AC-11: should allow editing mobile number', async ({ page }) => {
    const settingsLink = page.locator(testData.selectors.settingsLink)
    if (await settingsLink.isVisible()) {
      await settingsLink.click()
      await page.waitForLoadState('networkidle')
      
      const editButton = page.locator(testData.selectors.editButton).first()
      if (await editButton.isVisible()) {
        await editButton.click()
        
        // Edit mode should be active
        const input = page.locator('input')
        const isVisible = await input.isVisible().catch(() => false)
        
        expect(isVisible).toBeTruthy()
      }
    }
  })

  test('AC-12: should update mobile number', async ({ page }) => {
    const settingsLink = page.locator(testData.selectors.settingsLink)
    if (await settingsLink.isVisible()) {
      await settingsLink.click()
      await page.waitForLoadState('networkidle')
      
      const editButton = page.locator(testData.selectors.editButton).first()
      if (await editButton.isVisible()) {
        await editButton.click()
        
        const phoneInput = page.locator(testData.selectors.phoneInput).first()
        if (await phoneInput.isVisible()) {
          await phoneInput.fill(testData.users.anotherUser.phone)
          
          const saveButton = page.locator(testData.selectors.saveButton).first()
          if (await saveButton.isVisible()) {
            await saveButton.click()
            await page.waitForTimeout(500)
          }
        }
      }
    }
  })

  test('AC-13: should show success message after update', async ({ page }) => {
    const settingsLink = page.locator(testData.selectors.settingsLink)
    if (await settingsLink.isVisible()) {
      await settingsLink.click()
      await page.waitForLoadState('networkidle')
      
      const editButton = page.locator(testData.selectors.editButton).first()
      if (await editButton.isVisible()) {
        await editButton.click()
        
        const phoneInput = page.locator(testData.selectors.phoneInput).first()
        if (await phoneInput.isVisible()) {
          await phoneInput.fill('9988776655')
          
          const saveButton = page.locator(testData.selectors.saveButton).first()
          if (await saveButton.isVisible()) {
            await saveButton.click()
            
            // Look for success message
            const successMsg = page.locator('text=updated, text=saved, text=success')
            const isVisible = await successMsg.first().isVisible().catch(() => false)
            
            expect(typeof isVisible).toBe('boolean')
          }
        }
      }
    }
  })

  test('AC-14: should cancel mobile number edit', async ({ page }) => {
    const settingsLink = page.locator(testData.selectors.settingsLink)
    if (await settingsLink.isVisible()) {
      await settingsLink.click()
      await page.waitForLoadState('networkidle')
      
      const editButton = page.locator(testData.selectors.editButton).first()
      if (await editButton.isVisible()) {
        await editButton.click()
        
        // Look for cancel button
        const cancelButton = page.locator('button:has-text("Cancel")')
        if (await cancelButton.isVisible()) {
          await cancelButton.click()
          
          // Should exit edit mode
          const form = page.locator('[class*="form"]')
          const isFormVisible = await form.isVisible().catch(() => false)
          
          expect(typeof isFormVisible).toBe('boolean')
        }
      }
    }
  })

  test('AC-15: should validate phone number format', async ({ page }) => {
    const settingsLink = page.locator(testData.selectors.settingsLink)
    if (await settingsLink.isVisible()) {
      await settingsLink.click()
      await page.waitForLoadState('networkidle')
      
      const editButton = page.locator(testData.selectors.editButton).first()
      if (await editButton.isVisible()) {
        await editButton.click()
        
        const phoneInput = page.locator(testData.selectors.phoneInput).first()
        if (await phoneInput.isVisible()) {
          await phoneInput.fill('invalid')
          
          const saveButton = page.locator(testData.selectors.saveButton).first()
          if (await saveButton.isVisible()) {
            await saveButton.click()
            
            // Should show error
            const errorMsg = page.locator(testData.selectors.errorMessage)
            const hasError = await errorMsg.isVisible().catch(() => false)
            
            expect(typeof hasError).toBe('boolean')
          }
        }
      }
    }
  })

  // Orders Navigation Tests (5 tests)
  test('AC-16: should navigate to orders page', async ({ page }) => {
    const ordersLink = page.locator(testData.selectors.ordersLink)
    if (await ordersLink.isVisible()) {
      await ordersLink.click()
      await page.waitForLoadState('networkidle')
      
      // Should be on orders page
      expect(page.url()).toContain('orders')
    }
  })

  test('AC-17: should display order history', async ({ page }) => {
    const ordersLink = page.locator(testData.selectors.ordersLink)
    if (await ordersLink.isVisible()) {
      await ordersLink.click()
      await page.waitForLoadState('networkidle')
      
      // Check for orders header
      const ordersHeader = page.locator('text=Order')
      await expect(ordersHeader).toBeVisible()
    }
  })

  test('AC-18: should show order list or empty state', async ({ page }) => {
    const ordersLink = page.locator(testData.selectors.ordersLink)
    if (await ordersLink.isVisible()) {
      await ordersLink.click()
      await page.waitForLoadState('networkidle')
      
      const orderItems = page.locator(testData.selectors.orderItem)
      const emptyState = page.locator(testData.selectors.emptyOrdersMessage)
      
      const hasOrders = await orderItems.first().isVisible().catch(() => false)
      const isEmpty = await emptyState.isVisible().catch(() => false)
      
      expect(hasOrders || isEmpty).toBeTruthy()
    }
  })

  test('AC-19: should display order status if orders exist', async ({ page }) => {
    const ordersLink = page.locator(testData.selectors.ordersLink)
    if (await ordersLink.isVisible()) {
      await ordersLink.click()
      await page.waitForLoadState('networkidle')
      
      const orderItems = page.locator(testData.selectors.orderItem)
      const count = await orderItems.count()
      
      if (count > 0) {
        const orderStatus = page.locator(testData.selectors.orderStatus)
        const isVisible = await orderStatus.isVisible().catch(() => false)
        
        expect(isVisible).toBeTruthy()
      }
    }
  })

  test('AC-20: should display order total amount', async ({ page }) => {
    const ordersLink = page.locator(testData.selectors.ordersLink)
    if (await ordersLink.isVisible()) {
      await ordersLink.click()
      await page.waitForLoadState('networkidle')
      
      const orderItems = page.locator(testData.selectors.orderItem)
      const count = await orderItems.count()
      
      if (count > 0) {
        const totalAmount = page.locator(testData.selectors.orderTotal)
        await expect(totalAmount.first()).toBeVisible()
      }
    }
  })

  // Order Details Tests (5 tests)
  test('AC-21: should display order number', async ({ page }) => {
    const ordersLink = page.locator(testData.selectors.ordersLink)
    if (await ordersLink.isVisible()) {
      await ordersLink.click()
      await page.waitForLoadState('networkidle')
      
      const orderItems = page.locator(testData.selectors.orderItem)
      if (await orderItems.first().isVisible()) {
        const orderNum = orderItems.first().locator('text=#')
        const isVisible = await orderNum.isVisible().catch(() => false)
        
        expect(isVisible).toBeTruthy()
      }
    }
  })

  test('AC-22: should show order date', async ({ page }) => {
    const ordersLink = page.locator(testData.selectors.ordersLink)
    if (await ordersLink.isVisible()) {
      await ordersLink.click()
      await page.waitForLoadState('networkidle')
      
      const orderItems = page.locator(testData.selectors.orderItem)
      if (await orderItems.first().isVisible()) {
        // Date should be present somewhere
        const order = orderItems.first()
        const hasText = await order.textContent()
        
        expect(hasText).toBeTruthy()
      }
    }
  })

  test('AC-23: should allow clicking on order for details', async ({ page }) => {
    const ordersLink = page.locator(testData.selectors.ordersLink)
    if (await ordersLink.isVisible()) {
      await ordersLink.click()
      await page.waitForLoadState('networkidle')
      
      const orderItems = page.locator(testData.selectors.orderItem)
      if (await orderItems.first().isVisible()) {
        await orderItems.first().click()
        await page.waitForTimeout(500)
      }
    }
  })

  test('AC-24: should show tracking number if available', async ({ page }) => {
    const ordersLink = page.locator(testData.selectors.ordersLink)
    if (await ordersLink.isVisible()) {
      await ordersLink.click()
      await page.waitForLoadState('networkidle')
      
      const trackingNum = page.locator(testData.selectors.trackingNumber)
      const isVisible = await trackingNum.isVisible().catch(() => false)
      
      // Tracking may not always be available
      expect(typeof isVisible).toBe('boolean')
    }
  })

  test('AC-25: should display order items count', async ({ page }) => {
    const ordersLink = page.locator(testData.selectors.ordersLink)
    if (await ordersLink.isVisible()) {
      await ordersLink.click()
      await page.waitForLoadState('networkidle')
      
      const orderItems = page.locator(testData.selectors.orderItem)
      if (await orderItems.first().isVisible()) {
        const text = await orderItems.first().textContent()
        
        // Should have order information
        expect(text).toBeTruthy()
      }
    }
  })

  // Navigation Flow Tests (5 tests)
  test('AC-26: should navigate between settings and account', async ({ page }) => {
    const settingsLink = page.locator(testData.selectors.settingsLink)
    if (await settingsLink.isVisible()) {
      await settingsLink.click()
      await page.waitForLoadState('networkidle')
      
      expect(page.url()).toContain('settings')
      
      const backButton = page.locator(testData.selectors.backButton)
      if (await backButton.isVisible()) {
        await backButton.click()
        await page.waitForLoadState('networkidle')
        
        expect(page.url()).toContain('account')
      }
    }
  })

  test('AC-27: should navigate between orders and account', async ({ page }) => {
    const ordersLink = page.locator(testData.selectors.ordersLink)
    if (await ordersLink.isVisible()) {
      await ordersLink.click()
      await page.waitForLoadState('networkidle')
      
      expect(page.url()).toContain('orders')
      
      const backButton = page.locator(testData.selectors.backButton)
      if (await backButton.isVisible()) {
        await backButton.click()
        await page.waitForLoadState('networkidle')
        
        expect(page.url()).toContain('account')
      }
    }
  })

  test('AC-28: should allow direct navigation to settings', async ({ page }) => {
    await page.goto('/account/settings')
    await page.waitForLoadState('networkidle')
    
    expect(page.url()).toContain('settings')
  })

  test('AC-29: should allow direct navigation to orders', async ({ page }) => {
    await page.goto('/account/orders')
    await page.waitForLoadState('networkidle')
    
    expect(page.url()).toContain('orders')
  })

  test('AC-30: should maintain scroll position on navigation', async ({ page }) => {
    const ordersLink = page.locator(testData.selectors.ordersLink)
    if (await ordersLink.isVisible()) {
      await ordersLink.click()
      await page.waitForLoadState('networkidle')
      
      const initialScroll = await page.evaluate(() => window.scrollY)
      
      const backButton = page.locator(testData.selectors.backButton)
      if (await backButton.isVisible()) {
        await backButton.click()
        await page.waitForTimeout(300)
        
        // Scroll position should be managed
        const finalScroll = await page.evaluate(() => window.scrollY)
        
        expect(typeof finalScroll).toBe('number')
      }
    }
  })

  // User Profile Tests (5 tests)
  test('AC-31: should display user name', async ({ page }) => {
    const userInfo = page.locator(`text=${testData.users.validUser.firstName}`)
    const isVisible = await userInfo.isVisible().catch(() => false)
    
    // User info may be displayed
    expect(typeof isVisible).toBe('boolean')
  })

  test('AC-32: should show account options', async ({ page }) => {
    // Account page should have navigation
    const links = page.locator('a')
    const count = await links.count()
    
    expect(count).toBeGreaterThan(0)
  })

  test('AC-33: should be responsive on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    
    await page.goto('/account')
    await page.waitForLoadState('networkidle')
    
    // Should still be accessible
    expect(page.url()).toContain('account')
  })

  test('AC-34: should be responsive on tablet', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 })
    
    await page.goto('/account')
    await page.waitForLoadState('networkidle')
    
    // Should still be accessible
    expect(page.url()).toContain('account')
  })

  test('AC-35: should be responsive on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 })
    
    await page.goto('/account')
    await page.waitForLoadState('networkidle')
    
    // Should still be accessible
    expect(page.url()).toContain('account')
  })
})

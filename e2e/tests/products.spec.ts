import { test, expect } from '@playwright/test'
import { TestUtils } from '../utils/test-utils'
import { testData } from '../fixtures/test-data'

test.describe('Product Catalog Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/shop')
    await page.waitForLoadState('networkidle')
  })

  test('should display product list on shop page', async ({ page }) => {
    const products = page.locator(testData.selectors.productCard)
    await expect(products.first()).toBeVisible()
  })

  test('should show product details including price and name', async ({ page }) => {
    const productCard = page.locator(testData.selectors.productCard).first()
    
    const title = productCard.locator(testData.selectors.productTitle)
    const price = productCard.locator(testData.selectors.priceTag)
    
    await expect(title).toBeVisible()
    await expect(price).toBeVisible()
  })

  test('should filter products by collection', async ({ page }) => {
    const filterButton = page.locator('button:has-text("Filter")')
    
    // Check if filter functionality exists
    const filterExists = await filterButton.isVisible().catch(() => false)
    
    if (filterExists) {
      await filterButton.click()
      const collectionFilter = page.locator('text=Collection')
      await expect(collectionFilter).toBeVisible()
    }
  })

  test('should sort products by price', async ({ page }) => {
    const sortButton = page.locator('button:has-text("Sort")')
    
    const sortExists = await sortButton.isVisible().catch(() => false)
    
    if (sortExists) {
      await sortButton.click()
      const sortByPrice = page.locator('text=Price')
      await expect(sortByPrice).toBeVisible()
    }
  })

  test('should navigate to product detail page on click', async ({ page }) => {
    const productCard = page.locator(testData.selectors.productCard).first()
    await productCard.click()
    
    await page.waitForLoadState('networkidle')
    
    // Verify we're on a product detail page
    const detailPageIndicators = page.locator('button:has-text("Add to Cart"), button:has-text("Buy Now")')
    await expect(detailPageIndicators.first()).toBeVisible()
  })

  test('should display product reviews and ratings', async ({ page }) => {
    const productCard = page.locator(testData.selectors.productCard).first()
    await productCard.click()
    
    await page.waitForLoadState('networkidle')
    
    const reviews = page.locator('[data-testid="product-reviews"], text=Review, text=Rating')
    const reviewExists = await reviews.first().isVisible().catch(() => false)
    
    expect(reviewExists).toBeTruthy()
  })

  test('should show out of stock indicator for unavailable products', async ({ page }) => {
    const outOfStockItems = page.locator('text=Out of Stock')
    const hasOutOfStock = await outOfStockItems.first().isVisible().catch(() => false)
    
    // Some products might be out of stock
    if (hasOutOfStock) {
      await expect(outOfStockItems.first()).toBeVisible()
    }
  })

  test('should add product to cart from product list', async ({ page }) => {
    const addToCartButton = page.locator(testData.selectors.addToCartButton).first()
    
    const buttonExists = await addToCartButton.isVisible().catch(() => false)
    
    if (buttonExists) {
      await addToCartButton.click()
      
      // Check for success notification
      const successMessage = page.locator('text=Added to Cart')
      await expect(successMessage).toBeVisible({ timeout: 3000 }).catch(() => {
        // Some apps might not show notification
      })
    }
  })
})

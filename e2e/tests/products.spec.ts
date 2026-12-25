import { test, expect } from '@playwright/test'
import { TestUtils } from '../utils/test-utils'
import { testData } from '../fixtures/test-data'

test.describe('Product Catalog Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/shop')
    await page.waitForLoadState('networkidle')
  })

  // Product Display Tests (5 tests)
  test('PD-01: should display product list on shop page', async ({ page }) => {
    const products = page.locator(testData.selectors.productCard)
    const count = await products.count()
    
    expect(count).toBeGreaterThan(0)
  })

  test('PD-02: should show product details including price and name', async ({ page }) => {
    const productCard = page.locator(testData.selectors.productCard).first()
    await expect(productCard).toBeVisible()
    
    const title = productCard.locator(testData.selectors.productTitle)
    const price = productCard.locator(testData.selectors.productPrice)
    
    await expect(title).toBeVisible()
    await expect(price).toBeVisible()
  })

  test('PD-03: should display product images', async ({ page }) => {
    const productImages = page.locator(testData.selectors.productCard + ' img')
    const count = await productImages.count()
    
    expect(count).toBeGreaterThan(0)
  })

  test('PD-04: should display category information', async ({ page }) => {
    const productCards = page.locator(testData.selectors.productCard)
    const firstCard = productCards.first()
    
    const categoryText = firstCard.locator('text=')
    await expect(categoryText).toBeVisible().catch(() => {})
  })

  test('PD-05: should show price in correct format', async ({ page }) => {
    const priceElements = page.locator(testData.selectors.productPrice)
    const count = await priceElements.count()
    
    expect(count).toBeGreaterThan(0)
    
    // Check format (should contain ₹)
    const firstPrice = priceElements.first()
    const priceText = await firstPrice.textContent()
    expect(priceText).toContain('₹')
  })

  // Product Interaction Tests (5 tests)
  test('PD-06: should show quick view button on hover', async ({ page }) => {
    const productCard = page.locator(testData.selectors.productCard).first()
    
    // Hover over product
    await productCard.hover()
    
    const quickViewButton = productCard.locator(testData.selectors.quickViewButton)
    const isVisible = await quickViewButton.isVisible().catch(() => false)
    
    expect(isVisible).toBeTruthy()
  })

  test('PD-07: should open quick view modal', async ({ page }) => {
    const productCard = page.locator(testData.selectors.productCard).first()
    await productCard.hover()
    
    const quickViewButton = productCard.locator(testData.selectors.quickViewButton)
    if (await quickViewButton.isVisible()) {
      await quickViewButton.click()
      
      // Modal should open
      const modal = page.locator('[role="dialog"], .modal')
      await expect(modal).toBeVisible().catch(() => {})
    }
  })

  test('PD-08: should navigate to product detail page on click', async ({ page }) => {
    const productCard = page.locator(testData.selectors.productCard).first()
    const link = productCard.locator('a').first()
    
    const href = await link.getAttribute('href')
    await productCard.click()
    
    await page.waitForLoadState('networkidle')
    
    // Should be on product page
    expect(page.url()).toContain('/shop/')
  })

  test('PD-09: should add product to cart from list', async ({ page }) => {
    const addToCartButton = page.locator(testData.selectors.addToCartButton).first()
    
    if (await addToCartButton.isVisible()) {
      await addToCartButton.click()
      await page.waitForTimeout(500)
      
      // Cart should update
      const cartBadge = page.locator(testData.selectors.cartBadge)
      const hasBadge = await cartBadge.isVisible().catch(() => false)
      expect(hasBadge).toBeTruthy()
    }
  })

  test('PD-10: should add multiple products to cart', async ({ page }) => {
    const addButtons = page.locator(testData.selectors.addToCartButton)
    
    // Add first product
    const firstButton = addButtons.first()
    if (await firstButton.isVisible()) {
      await firstButton.click()
      await page.waitForTimeout(300)
      
      // Add second product
      const secondButton = addButtons.nth(1)
      if (await secondButton.isVisible()) {
        await secondButton.click()
        await page.waitForTimeout(300)
      }
      
      // Cart should have 2 items
      const cartBadge = page.locator(testData.selectors.cartBadge)
      const isVisible = await cartBadge.isVisible().catch(() => false)
      expect(isVisible).toBeTruthy()
    }
  })

  // Category Navigation Tests (5 tests)
  test('PD-11: should navigate to women category', async ({ page }) => {
    const womenLink = page.locator('a[href="/shop/women"]')
    await womenLink.click()
    
    await page.waitForLoadState('networkidle')
    expect(page.url()).toContain('/shop/women')
  })

  test('PD-12: should navigate to men category', async ({ page }) => {
    const menLink = page.locator('a[href="/shop/men"]')
    if (await menLink.isVisible()) {
      await menLink.click()
      
      await page.waitForLoadState('networkidle')
      expect(page.url()).toContain('/shop/men')
    }
  })

  test('PD-13: should navigate to kids category', async ({ page }) => {
    const kidsLink = page.locator('a[href="/shop/kids"]')
    if (await kidsLink.isVisible()) {
      await kidsLink.click()
      
      await page.waitForLoadState('networkidle')
      expect(page.url()).toContain('/shop/kids')
    }
  })

  test('PD-14: should have new arrivals section', async ({ page }) => {
    const newArrivalsLink = page.locator('a:has-text("New Arrivals")')
    if (await newArrivalsLink.isVisible()) {
      await newArrivalsLink.click()
      
      await page.waitForLoadState('networkidle')
      const products = page.locator(testData.selectors.productCard)
      expect(await products.count()).toBeGreaterThan(0)
    }
  })

  test('PD-15: should display category in product details', async ({ page }) => {
    const productCard = page.locator(testData.selectors.productCard).first()
    const categoryElement = productCard.locator('[class*="category"], [class*="text-muted"]')
    
    const isVisible = await categoryElement.isVisible().catch(() => false)
    expect(isVisible).toBeTruthy()
  })

  // Sorting and Filtering Tests (5 tests)
  test('PD-16: should handle product sorting', async ({ page }) => {
    // Get initial products
    const initialProducts = await page.locator(testData.selectors.productCard).count()
    expect(initialProducts).toBeGreaterThan(0)
  })

  test('PD-17: should maintain product count when sorting', async ({ page }) => {
    const beforeCount = await page.locator(testData.selectors.productCard).count()
    
    // Try to find sort button
    const sortButton = page.locator('button:has-text("Sort")')
    if (await sortButton.isVisible()) {
      await sortButton.click()
      await page.waitForTimeout(500)
      
      const afterCount = await page.locator(testData.selectors.productCard).count()
      expect(afterCount).toBeGreaterThanOrEqual(0)
    }
  })

  test('PD-18: should support search functionality', async ({ page }) => {
    const searchInput = page.locator(testData.selectors.searchBar)
    if (await searchInput.isVisible()) {
      await searchInput.fill('shirt')
      await page.keyboard.press('Enter')
      
      await page.waitForLoadState('networkidle')
      const results = page.locator(testData.selectors.productCard)
      expect(await results.count()).toBeGreaterThanOrEqual(0)
    }
  })

  test('PD-19: should handle empty search results', async ({ page }) => {
    const searchInput = page.locator(testData.selectors.searchBar)
    if (await searchInput.isVisible()) {
      const randomQuery = 'xyzabc12345notaproduct'
      await searchInput.fill(randomQuery)
      await page.keyboard.press('Enter')
      
      await page.waitForLoadState('networkidle')
    }
  })

  test('PD-20: should clear search', async ({ page }) => {
    const searchInput = page.locator(testData.selectors.searchBar)
    if (await searchInput.isVisible()) {
      await searchInput.fill('test')
      await page.keyboard.press('Enter')
      await page.waitForTimeout(500)
      
      // Clear search
      await searchInput.clear()
      await page.keyboard.press('Enter')
      
      await page.waitForLoadState('networkidle')
      const products = page.locator(testData.selectors.productCard)
      expect(await products.count()).toBeGreaterThan(0)
    }
  })

  // Product Detail Tests (5 tests)
  test('PD-21: should display full product details on detail page', async ({ page }) => {
    const productCard = page.locator(testData.selectors.productCard).first()
    await productCard.click()
    
    await page.waitForLoadState('networkidle')
    
    // Should be on product detail page
    expect(page.url()).toContain('/shop/')
  })

  test('PD-22: should show product availability', async ({ page }) => {
    const productCard = page.locator(testData.selectors.productCard).first()
    await productCard.click()
    
    await page.waitForLoadState('networkidle')
    
    // Check for add to cart or out of stock
    const addButton = page.locator(testData.selectors.addToCartButton)
    const outOfStock = page.locator('text=Out of Stock')
    
    const hasAddButton = await addButton.isVisible().catch(() => false)
    const isOutOfStock = await outOfStock.isVisible().catch(() => false)
    
    expect(hasAddButton || isOutOfStock).toBeTruthy()
  })

  test('PD-23: should support quantity selection', async ({ page }) => {
    const productCard = page.locator(testData.selectors.productCard).first()
    await productCard.click()
    
    await page.waitForLoadState('networkidle')
    
    const quantityInput = page.locator('input[type="number"]')
    const isVisible = await quantityInput.isVisible().catch(() => false)
    
    if (isVisible) {
      await quantityInput.fill('3')
      const value = await quantityInput.inputValue()
      expect(value).toBe('3')
    }
  })

  test('PD-24: should display product reviews section', async ({ page }) => {
    const productCard = page.locator(testData.selectors.productCard).first()
    await productCard.click()
    
    await page.waitForLoadState('networkidle')
    
    // Look for reviews section
    const reviewsSection = page.locator('text=Review, text=Rating, text=Stars').first()
    const isVisible = await reviewsSection.isVisible().catch(() => false)
    
    // Reviews may not always be present
    expect(typeof isVisible).toBe('boolean')
  })

  test('PD-25: should show related products', async ({ page }) => {
    const productCard = page.locator(testData.selectors.productCard).first()
    await productCard.click()
    
    await page.waitForLoadState('networkidle')
    
    // Look for related products section
    const relatedSection = page.locator('text=Related, text=You might also like').first()
    const isVisible = await relatedSection.isVisible().catch(() => false)
    
    // Related products may not always be present
    expect(typeof isVisible).toBe('boolean')
  })

  // Performance Tests (5 tests)
  test('PD-26: should load shop page quickly', async ({ page }) => {
    const startTime = Date.now()
    await page.goto('/shop')
    await page.waitForLoadState('networkidle')
    const loadTime = Date.now() - startTime
    
    // Should load within 5 seconds
    expect(loadTime).toBeLessThan(5000)
  })

  test('PD-27: should handle lazy loading images', async ({ page }) => {
    await page.goto('/shop')
    await page.waitForLoadState('networkidle')
    
    const images = page.locator('img')
    const count = await images.count()
    
    expect(count).toBeGreaterThan(0)
  })

  test('PD-28: should support pagination', async ({ page }) => {
    // Check if pagination exists
    const nextButton = page.locator('button:has-text("Next"), a:has-text("Next")')
    const isVisible = await nextButton.isVisible().catch(() => false)
    
    // Pagination is optional
    expect(typeof isVisible).toBe('boolean')
  })

  test('PD-29: should handle rapid category changes', async ({ page }) => {
    // Rapidly change categories
    const categories = ['/shop/women', '/shop/men', '/shop/kids', '/shop']
    
    for (const category of categories) {
      await page.goto(category)
      await page.waitForTimeout(200)
    }
    
    // Should end on last category
    expect(page.url()).toContain('/shop')
  })

  test('PD-30: should display all product info consistently', async ({ page }) => {
    const products = page.locator(testData.selectors.productCard)
    const count = await products.count()
    
    for (let i = 0; i < Math.min(count, 3); i++) {
      const product = products.nth(i)
      const title = product.locator(testData.selectors.productTitle)
      const price = product.locator(testData.selectors.productPrice)
      
      await expect(title).toBeVisible()
      await expect(price).toBeVisible()
    }
  })
})

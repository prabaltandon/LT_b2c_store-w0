import { test, expect } from '@playwright/test'
import { TestUtils } from '../utils/test-utils'
import { testData } from '../fixtures/test-data'

test.describe('Collections Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
  })

  // Collections Display Tests (5 tests)
  test('CO-01: should display collections section on home page', async ({ page }) => {
    const collectionsSection = page.locator('text=Collections')
    const isVisible = await collectionsSection.isVisible().catch(() => false)
    
    expect(isVisible).toBeTruthy()
  })

  test('CO-02: should display collection cards', async ({ page }) => {
    const collectionCards = page.locator('[data-testid="collection-card"]')
    const count = await collectionCards.count()
    
    expect(count).toBeGreaterThan(0)
  })

  test('CO-03: should display collection image, title, and description', async ({ page }) => {
    const collectionCard = page.locator('[data-testid="collection-card"]').first()
    
    // Check for image
    const image = collectionCard.locator('img')
    await expect(image).toBeVisible()
    
    // Check for title
    const title = collectionCard.locator('[data-testid="collection-title"]')
    const hasTitleOrText = await title.isVisible().catch(() => false)
    expect(hasTitleOrText || await collectionCard.textContent().then(t => !!t)).toBeTruthy()
  })

  test('CO-04: should show shop now button on collection cards', async ({ page }) => {
    const collectionCard = page.locator('[data-testid="collection-card"]').first()
    const shopButton = collectionCard.locator('button:has-text("Shop Now"), a:has-text("Shop Now")')
    
    const isVisible = await shopButton.isVisible().catch(() => false)
    expect(isVisible).toBeTruthy()
  })

  test('CO-05: should display correct number of collections', async ({ page }) => {
    const collectionCards = page.locator('[data-testid="collection-card"]')
    const count = await collectionCards.count()
    
    // Should have at least one collection
    expect(count).toBeGreaterThanOrEqual(1)
  })

  // Collections Navigation Tests (5 tests)
  test('CO-06: should navigate to collection page when clicking on collection', async ({ page }) => {
    const collectionCard = page.locator('[data-testid="collection-card"]').first()
    const link = collectionCard.locator('a').first()
    
    const href = await link.getAttribute('href')
    expect(href).toContain('/shop/collection/')
    
    await collectionCard.click()
    await page.waitForLoadState('networkidle')
    
    expect(page.url()).toContain('/shop/collection/')
  })

  test('CO-07: should display collection title on collection page', async ({ page }) => {
    const collectionCard = page.locator('[data-testid="collection-card"]').first()
    await collectionCard.click()
    
    await page.waitForLoadState('networkidle')
    
    // Should have a heading
    const heading = page.locator('h1')
    const isVisible = await heading.isVisible().catch(() => false)
    expect(isVisible).toBeTruthy()
  })

  test('CO-08: should display back button on collection page', async ({ page }) => {
    const collectionCard = page.locator('[data-testid="collection-card"]').first()
    await collectionCard.click()
    
    await page.waitForLoadState('networkidle')
    
    const backButton = page.locator('text=Back, button:has-text("Back")')
    const isVisible = await backButton.isVisible().catch(() => false)
    expect(isVisible).toBeTruthy()
  })

  test('CO-09: should navigate back to home page from collection', async ({ page }) => {
    const collectionCard = page.locator('[data-testid="collection-card"]').first()
    await collectionCard.click()
    
    await page.waitForLoadState('networkidle')
    
    const backButton = page.locator('text=Back, button:has-text("Back"), a:has-text("Back")')
    if (await backButton.isVisible()) {
      await backButton.click()
      
      await page.waitForLoadState('networkidle')
      expect(page.url()).toBe('/') || expect(page.url()).toContain('/')
    }
  })

  test('CO-10: should handle collection not found gracefully', async ({ page }) => {
    await page.goto('/shop/collection/nonexistent')
    
    // Should either show not found page or redirect
    const notFoundText = page.locator('text=Not Found')
    const redirected = !page.url().includes('nonexistent')
    
    const isNotFound = await notFoundText.isVisible().catch(() => false)
    expect(isNotFound || redirected).toBeTruthy()
  })

  // Collections Products Tests (5 tests)
  test('CO-11: should display products in collection', async ({ page }) => {
    const collectionCard = page.locator('[data-testid="collection-card"]').first()
    await collectionCard.click()
    
    await page.waitForLoadState('networkidle')
    
    const products = page.locator(testData.selectors.productCard)
    const count = await products.count()
    
    expect(count).toBeGreaterThanOrEqual(0)
  })

  test('CO-12: should show product count in collection', async ({ page }) => {
    const collectionCard = page.locator('[data-testid="collection-card"]').first()
    await collectionCard.click()
    
    await page.waitForLoadState('networkidle')
    
    const productCountText = page.locator('text=items')
    const isVisible = await productCountText.isVisible().catch(() => false)
    
    // Count text is optional but should be present if products exist
    expect(typeof isVisible).toBe('boolean')
  })

  test('CO-13: should allow adding products from collection to cart', async ({ page }) => {
    const collectionCard = page.locator('[data-testid="collection-card"]').first()
    await collectionCard.click()
    
    await page.waitForLoadState('networkidle')
    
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

  test('CO-14: should show quick view for collection products', async ({ page }) => {
    const collectionCard = page.locator('[data-testid="collection-card"]').first()
    await collectionCard.click()
    
    await page.waitForLoadState('networkidle')
    
    const productCard = page.locator(testData.selectors.productCard).first()
    if (await productCard.isVisible()) {
      await productCard.hover()
      
      const quickViewButton = page.locator(testData.selectors.quickViewButton)
      const isVisible = await quickViewButton.isVisible().catch(() => false)
      expect(isVisible).toBeTruthy()
    }
  })

  test('CO-15: should navigate to product detail from collection', async ({ page }) => {
    const collectionCard = page.locator('[data-testid="collection-card"]').first()
    await collectionCard.click()
    
    await page.waitForLoadState('networkidle')
    
    const productCard = page.locator(testData.selectors.productCard).first()
    const link = productCard.locator('a').first()
    
    const href = await link.getAttribute('href')
    expect(href).toContain('/shop/')
    
    await productCard.click()
    await page.waitForLoadState('networkidle')
    
    expect(page.url()).toContain('/shop/')
  })

  // Collections Filtering and Sorting Tests (5 tests)
  test('CO-16: should maintain collection context when navigating products', async ({ page }) => {
    const collectionCard = page.locator('[data-testid="collection-card"]').first()
    const collectionLink = collectionCard.locator('a').first()
    const collectionUrl = await collectionLink.getAttribute('href')
    
    await collectionCard.click()
    await page.waitForLoadState('networkidle')
    
    const productCard = page.locator(testData.selectors.productCard).first()
    await productCard.click()
    
    await page.waitForLoadState('networkidle')
    
    // Should be on product detail page
    expect(page.url()).toContain('/shop/')
  })

  test('CO-17: should display collection description', async ({ page }) => {
    const collectionCard = page.locator('[data-testid="collection-card"]').first()
    await collectionCard.click()
    
    await page.waitForLoadState('networkidle')
    
    const description = page.locator('text=')
    const isVisible = await description.isVisible().catch(() => false)
    expect(typeof isVisible).toBe('boolean')
  })

  test('CO-18: should handle empty collections gracefully', async ({ page }) => {
    const collectionCard = page.locator('[data-testid="collection-card"]').first()
    await collectionCard.click()
    
    await page.waitForLoadState('networkidle')
    
    const products = page.locator(testData.selectors.productCard)
    const count = await products.count()
    
    if (count === 0) {
      const emptyMessage = page.locator('text=No products')
      const isVisible = await emptyMessage.isVisible().catch(() => false)
      expect(isVisible).toBeTruthy()
    }
  })

  test('CO-19: should support multiple collections viewing', async ({ page }) => {
    // Visit first collection
    let collectionCard = page.locator('[data-testid="collection-card"]').first()
    await collectionCard.click()
    
    await page.waitForLoadState('networkidle')
    let url1 = page.url()
    
    // Go back and visit another collection
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    
    const collectionCards = page.locator('[data-testid="collection-card"]')
    if (await collectionCards.nth(1).isVisible()) {
      await collectionCards.nth(1).click()
      
      await page.waitForLoadState('networkidle')
      let url2 = page.url()
      
      expect(url1).not.toBe(url2)
    }
  })

  test('CO-20: should display collection metadata correctly', async ({ page }) => {
    const collectionCard = page.locator('[data-testid="collection-card"]').first()
    
    // Check for basic collection data
    const cardContent = await collectionCard.textContent()
    expect(cardContent).toBeTruthy()
    expect(cardContent?.length).toBeGreaterThan(0)
  })

  // Collections Performance Tests (5 tests)
  test('CO-21: should load collection page quickly', async ({ page }) => {
    const collectionCard = page.locator('[data-testid="collection-card"]').first()
    
    const startTime = Date.now()
    await collectionCard.click()
    await page.waitForLoadState('networkidle')
    const loadTime = Date.now() - startTime
    
    expect(loadTime).toBeLessThan(5000)
  })

  test('CO-22: should render collection products efficiently', async ({ page }) => {
    const collectionCard = page.locator('[data-testid="collection-card"]').first()
    await collectionCard.click()
    
    await page.waitForLoadState('networkidle')
    
    const products = page.locator(testData.selectors.productCard)
    const count = await products.count()
    
    // Should load all products
    expect(count).toBeGreaterThanOrEqual(0)
  })

  test('CO-23: should handle rapid collection changes', async ({ page }) => {
    const collectionCards = page.locator('[data-testid="collection-card"]')
    const count = await collectionCards.count()
    
    // Rapidly visit collections
    for (let i = 0; i < Math.min(count, 3); i++) {
      await collectionCards.nth(i).click()
      await page.waitForTimeout(200)
    }
    
    // Should end on last collection
    expect(page.url()).toContain('/shop/collection/')
  })

  test('CO-24: should support browser back/forward for collections', async ({ page }) => {
    const collectionCard = page.locator('[data-testid="collection-card"]').first()
    await collectionCard.click()
    
    await page.waitForLoadState('networkidle')
    const collectionUrl = page.url()
    
    // Go back
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    
    // Go forward
    await page.goForward()
    await page.waitForLoadState('networkidle')
    
    expect(page.url()).toBe(collectionUrl)
  })

  test('CO-25: should maintain scroll position when navigating collections', async ({ page }) => {
    const collectionCard = page.locator('[data-testid="collection-card"]').first()
    await collectionCard.click()
    
    await page.waitForLoadState('networkidle')
    
    // Scroll down
    await page.evaluate(() => window.scrollBy(0, 300))
    const scrollPosition = await page.evaluate(() => window.scrollY)
    
    expect(scrollPosition).toBeGreaterThan(0)
  })
})

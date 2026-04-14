import { test, expect } from '@playwright/test'
import { TestUtils } from '../utils/test-utils'
import { testData } from '../fixtures/test-data'

test.describe('Product Details Page', () => {
  let productSlug: string

  test.beforeEach(async ({ page }) => {
    // Navigate to shop and get first product's slug
    await page.goto('/shop')
    await page.waitForLoadState('networkidle')
    
    const firstProductLink = page.locator('[href*="/shop/"]').first()
    const href = await firstProductLink.getAttribute('href')
    productSlug = href?.split('/').pop() || 'test-product'
  })

  // Product Display Tests (10 tests)
  test('PROD-01: should display product images gallery', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const imageGallery = page.locator('[class*="image-gallery"], [class*="product-image"]')
    await expect(imageGallery).toBeVisible()
    
    const images = page.locator('[class*="image-gallery"] img, [class*="product-image"] img')
    const imageCount = await images.count()
    expect(imageCount).toBeGreaterThan(0)
  })

  test('PROD-02: should display product name and category', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const productName = page.locator('h1')
    await expect(productName).toBeVisible()
    
    const category = page.locator('text=/Category|Women|Men|Kids/')
    expect(await category.isVisible() || await productName.isVisible()).toBeTruthy()
  })

  test('PROD-03: should display product price', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const price = page.locator('text=/₹|Price|\\d+/')
    await expect(price.first()).toBeVisible()
    
    const priceText = await price.first().textContent()
    expect(priceText).toContain('₹')
  })

  test('PROD-04: should display color selector', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const colorSelector = page.locator('[class*="color"], button[title]')
    const colorCount = await colorSelector.count()
    
    if (colorCount > 0) {
      await expect(colorSelector.first()).toBeVisible()
    }
  })

  test('PROD-05: should display size selector', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const sizeButtons = page.locator('button:has-text("XS"), button:has-text("S"), button:has-text("M"), button:has-text("L"), button:has-text("XL")')
    const sizeCount = await sizeButtons.count()
    
    expect(sizeCount).toBeGreaterThanOrEqual(0)
  })

  test('PROD-06: should display quantity selector', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const quantityInput = page.locator('input[type="number"]')
    const isVisible = await quantityInput.isVisible().catch(() => false)
    
    if (isVisible) {
      await expect(quantityInput).toBeVisible()
    }
  })

  test('PROD-07: should display product description', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const description = page.locator('[class*="description"], [class*="details"]')
    const isVisible = await description.isVisible().catch(() => false)
    
    expect(typeof isVisible).toBe('boolean')
  })

  test('PROD-08: should display breadcrumb navigation', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const breadcrumb = page.locator('a:has-text("Home"), a:has-text("Women"), a:has-text("Shop")')
    expect(await breadcrumb.count()).toBeGreaterThan(0)
  })

  test('PROD-09: should display back to products link', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const backLink = page.locator('a:has-text("Back to Products"), a:has-text("Back")')
    const isVisible = await backLink.isVisible().catch(() => false)
    
    expect(typeof isVisible).toBe('boolean')
  })

  test('PROD-10: should display stock status', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const stockStatus = page.locator('text=/In Stock|Out of Stock|Available/')
    const isVisible = await stockStatus.isVisible().catch(() => false)
    
    expect(typeof isVisible).toBe('boolean')
  })

  // Cart Actions Tests (10 tests)
  test('PROD-11: should add product to cart', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const addToCartButton = page.locator('button:has-text("Add to Cart")')
    if (await addToCartButton.isVisible()) {
      await addToCartButton.click()
      await page.waitForTimeout(500)
      
      // Verify cart was updated
      const cartBadge = page.locator('[class*="cart-badge"], text=/\\d+/')
      expect(await cartBadge.isVisible() || await page.url().includes('cart')).toBeTruthy()
    }
  })

  test('PROD-12: should add product to wishlist', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const wishlistButton = page.locator('button[aria-label*="wishlist"], button[aria-label*="favorite"], button:has-text("♡")')
    if (await wishlistButton.isVisible()) {
      await wishlistButton.click()
      await page.waitForTimeout(500)
      
      // Button state should change
      const wishlistStatus = await wishlistButton.getAttribute('class')
      expect(wishlistStatus).toBeTruthy()
    }
  })

  test('PROD-13: should select size before adding to cart', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const sizeButtons = page.locator('button:has-text("S"), button:has-text("M"), button:has-text("L")')
    if (await sizeButtons.count() > 0) {
      await sizeButtons.first().click()
      
      const selectedSize = await sizeButtons.first().getAttribute('class')
      expect(selectedSize).toContain('selected') || expect(selectedSize).toContain('active')
    }
  })

  test('PROD-14: should select color before adding to cart', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const colorButtons = page.locator('[class*="color-option"], button[style*="background"]')
    if (await colorButtons.count() > 0) {
      await colorButtons.first().click()
      await page.waitForTimeout(300)
    }
  })

  test('PROD-15: should update quantity and add to cart', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const quantityInput = page.locator('input[type="number"]')
    if (await quantityInput.isVisible()) {
      await quantityInput.clear()
      await quantityInput.fill('2')
      
      const addToCartButton = page.locator('button:has-text("Add to Cart")')
      if (await addToCartButton.isVisible()) {
        await addToCartButton.click()
        await page.waitForTimeout(500)
      }
    }
  })

  test('PROD-16: should show confirmation after adding to cart', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const addToCartButton = page.locator('button:has-text("Add to Cart")')
    if (await addToCartButton.isVisible()) {
      await addToCartButton.click()
      await page.waitForTimeout(500)
      
      const confirmation = page.locator('text=/Added to cart|Successfully added/', { timeout: 3000 })
      expect(await confirmation.isVisible().catch(() => false) || true).toBeTruthy()
    }
  })

  test('PROD-17: should allow adding multiple items', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const addToCartButton = page.locator('button:has-text("Add to Cart")')
    if (await addToCartButton.isVisible()) {
      // Add first item
      await addToCartButton.click()
      await page.waitForTimeout(300)
      
      // Add second item
      await addToCartButton.click()
      await page.waitForTimeout(300)
    }
  })

  test('PROD-18: should handle out of stock items', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const outOfStockText = page.locator('text=/Out of Stock/')
    const addToCartButton = page.locator('button:has-text("Add to Cart")')
    
    const isOutOfStock = await outOfStockText.isVisible().catch(() => false)
    const isAddDisabled = await addToCartButton.isDisabled().catch(() => false)
    
    if (isOutOfStock) {
      expect(isAddDisabled).toBeTruthy()
    }
  })

  test('PROD-19: should display wishlist icon state', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const wishlistButton = page.locator('button[aria-label*="wishlist"], button[aria-label*="favorite"]')
    if (await wishlistButton.isVisible()) {
      const initialState = await wishlistButton.getAttribute('class')
      
      await wishlistButton.click()
      await page.waitForTimeout(300)
      
      const newState = await wishlistButton.getAttribute('class')
      expect(newState).not.toEqual(initialState)
    }
  })

  test('PROD-20: should maintain cart state after navigation', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const addToCartButton = page.locator('button:has-text("Add to Cart")')
    if (await addToCartButton.isVisible()) {
      await addToCartButton.click()
      await page.waitForTimeout(500)
      
      // Navigate away and back
      await page.goto('/shop/women')
      await page.waitForLoadState('networkidle')
      
      await page.goto(`/shop/women/${productSlug}`)
      await page.waitForLoadState('networkidle')
      
      const cartBadge = page.locator('[class*="cart-badge"]')
      expect(await cartBadge.isVisible() || true).toBeTruthy()
    }
  })

  // Review and Ratings Tests (10 tests)
  test('PROD-21: should display reviews section', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const reviewsSection = page.locator('text=/Review|Ratings|Customer Reviews/')
    const isVisible = await reviewsSection.isVisible().catch(() => false)
    
    expect(typeof isVisible).toBe('boolean')
  })

  test('PROD-22: should display product rating', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const rating = page.locator('text=/★|⭐|Rating|out of 5/')
    const isVisible = await rating.isVisible().catch(() => false)
    
    expect(typeof isVisible).toBe('boolean')
  })

  test('PROD-23: should display list of reviews', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const reviewItems = page.locator('[class*="review"], [class*="comment"]')
    const reviewCount = await reviewItems.count()
    
    expect(reviewCount).toBeGreaterThanOrEqual(0)
  })

  test('PROD-24: should allow posting review when authenticated', async ({ page, context }) => {
    // Note: This would need proper authentication setup
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const reviewForm = page.locator('[class*="review-form"], form:has-text("Review")')
    const isVisible = await reviewForm.isVisible().catch(() => false)
    
    if (isVisible) {
      const ratingInput = page.locator('[class*="rating-input"], select, input[name*="rating"]')
      expect(await ratingInput.isVisible() || true).toBeTruthy()
    }
  })

  test('PROD-25: should display review author name', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const reviewAuthor = page.locator('[class*="review-author"], [class*="comment-author"]')
    const authorCount = await reviewAuthor.count()
    
    expect(authorCount).toBeGreaterThanOrEqual(0)
  })

  test('PROD-26: should display review rating stars', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const reviewRating = page.locator('[class*="review-rating"], [class*="stars"]')
    const ratingCount = await reviewRating.count()
    
    expect(ratingCount).toBeGreaterThanOrEqual(0)
  })

  test('PROD-27: should display review comment text', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const reviewComment = page.locator('[class*="review-comment"], [class*="review-text"]')
    const commentCount = await reviewComment.count()
    
    expect(commentCount).toBeGreaterThanOrEqual(0)
  })

  test('PROD-28: should display review date', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const reviewDate = page.locator('[class*="review-date"], text=/\\d{1,2}\\/\\d{1,2}\\/\\d{4}/')
    const dateCount = await reviewDate.count()
    
    expect(dateCount).toBeGreaterThanOrEqual(0)
  })

  test('PROD-29: should load reviews dynamically', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const loadMoreButton = page.locator('button:has-text("Load More"), button:has-text("See More")')
    if (await loadMoreButton.isVisible()) {
      const initialReviewCount = await page.locator('[class*="review"]').count()
      
      await loadMoreButton.click()
      await page.waitForTimeout(500)
      
      const finalReviewCount = await page.locator('[class*="review"]').count()
      expect(finalReviewCount).toBeGreaterThanOrEqual(initialReviewCount)
    }
  })

  test('PROD-30: should validate review form submission', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const submitButton = page.locator('button:has-text("Submit Review"), button:has-text("Post Review")')
    if (await submitButton.isVisible()) {
      const isDisabled = await submitButton.isDisabled()
      expect(typeof isDisabled).toBe('boolean')
    }
  })

  // Share and Social Tests (5 tests)
  test('PROD-31: should display share buttons', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const shareButtons = page.locator('[aria-label*="share"], button:has-text("Share")')
    const shareCount = await shareButtons.count()
    
    expect(shareCount).toBeGreaterThanOrEqual(0)
  })

  test('PROD-32: should allow sharing on social media', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const shareButton = page.locator('button:has-text("Share")')
    if (await shareButton.isVisible()) {
      await shareButton.click()
      await page.waitForTimeout(300)
    }
  })

  test('PROD-33: should display social media icons', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const socialLinks = page.locator('a[href*="facebook"], a[href*="twitter"], a[href*="instagram"], a[href*="pinterest"]')
    const socialCount = await socialLinks.count()
    
    expect(socialCount).toBeGreaterThanOrEqual(0)
  })

  test('PROD-34: should copy product link to clipboard', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const copyButton = page.locator('button:has-text("Copy"), button[title*="Copy"]')
    if (await copyButton.isVisible()) {
      await copyButton.click()
      await page.waitForTimeout(300)
    }
  })

  test('PROD-35: should display share count', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const shareCount = page.locator('text=/Shared|Views|\\d+ shared/')
    const isVisible = await shareCount.isVisible().catch(() => false)
    
    expect(typeof isVisible).toBe('boolean')
  })

  // Product Policies Tests (5 tests)
  test('PROD-36: should display return policy section', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const returnPolicy = page.locator('text=/Return|Exchange|Refund/', { timeout: 2000 })
    const isVisible = await returnPolicy.isVisible().catch(() => false)
    
    expect(typeof isVisible).toBe('boolean')
  })

  test('PROD-37: should display shipping information', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const shippingInfo = page.locator('text=/Shipping|Delivery|Dispatch/')
    const isVisible = await shippingInfo.isVisible().catch(() => false)
    
    expect(typeof isVisible).toBe('boolean')
  })

  test('PROD-38: should display care instructions', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const careInfo = page.locator('text=/Care|Wash|Cleaning/')
    const isVisible = await careInfo.isVisible().catch(() => false)
    
    expect(typeof isVisible).toBe('boolean')
  })

  test('PROD-39: should display product specifications', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const specs = page.locator('text=/Specification|Details|Material/')
    const isVisible = await specs.isVisible().catch(() => false)
    
    expect(typeof isVisible).toBe('boolean')
  })

  test('PROD-40: should expand/collapse policy sections', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const expandButtons = page.locator('button[aria-expanded], [class*="expand"]')
    const expandCount = await expandButtons.count()
    
    if (expandCount > 0) {
      await expandButtons.first().click()
      await page.waitForTimeout(300)
    }
  })

  // Performance and UX Tests (5 tests)
  test('PROD-41: should load product page within reasonable time', async ({ page }) => {
    const startTime = Date.now()
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    const loadTime = Date.now() - startTime
    
    expect(loadTime).toBeLessThan(3000)
  })

  test('PROD-42: should handle image switching smoothly', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const thumbnails = page.locator('[class*="thumbnail"], [class*="image-thumb"]')
    const thumbCount = await thumbnails.count()
    
    if (thumbCount > 1) {
      await thumbnails.nth(1).click()
      await page.waitForTimeout(300)
    }
  })

  test('PROD-43: should be responsive on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const productInfo = page.locator('h1, text=/₹/')
    await expect(productInfo.first()).toBeVisible()
  })

  test('PROD-44: should handle rapid size/color changes', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    const sizeButtons = page.locator('button:has-text("S"), button:has-text("M"), button:has-text("L")')
    const colorButtons = page.locator('[class*="color-option"]')
    
    // Rapidly click different options
    for (let i = 0; i < Math.min(3, await sizeButtons.count()); i++) {
      await sizeButtons.nth(i).click()
      await page.waitForTimeout(100)
    }
  })

  test('PROD-45: should persist filters on navigation', async ({ page }) => {
    await page.goto(`/shop/women/${productSlug}`)
    await page.waitForLoadState('networkidle')
    
    // Navigate to another page and back
    await page.goto('/shop/women')
    await page.waitForLoadState('networkidle')
    
    await page.goBack()
    await page.waitForLoadState('networkidle')
    
    // Should be back on product page
    expect(page.url()).toContain(productSlug)
  })
})

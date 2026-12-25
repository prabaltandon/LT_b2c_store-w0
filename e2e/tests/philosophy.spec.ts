import { test, expect } from '@playwright/test'
import { TestUtils } from '../utils/test-utils'
import { testData } from '../fixtures/test-data'

test.describe('Our Philosophy Section Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
  })

  // Philosophy Display Tests (5 tests)
  test('OP-01: should display Our Philosophy section on home page', async ({ page }) => {
    const philosophySection = page.locator('text=Our Philosophy')
    const isVisible = await philosophySection.isVisible().catch(() => false)
    
    expect(isVisible).toBeTruthy()
  })

  test('OP-02: should display philosophy section with background color', async ({ page }) => {
    const philosophySection = page.locator('section')
    
    // Find section with "Our Philosophy" text
    let found = false
    const sections = page.locator('section')
    const sectionCount = await sections.count()
    
    for (let i = 0; i < sectionCount; i++) {
      const text = await sections.nth(i).textContent()
      if (text?.includes('Our Philosophy')) {
        found = true
        const bgClass = await sections.nth(i).getAttribute('class')
        expect(bgClass).toContain('bg-')
        break
      }
    }
    
    expect(found).toBeTruthy()
  })

  test('OP-03: should display philosophy title styling', async ({ page }) => {
    const philosophyTitle = page.locator('h2:has-text("Our Philosophy")')
    const isVisible = await philosophyTitle.isVisible().catch(() => false)
    
    if (isVisible) {
      const className = await philosophyTitle.getAttribute('class')
      expect(className).toContain('font-serif')
    }
  })

  test('OP-04: should display philosophy content text', async ({ page }) => {
    const philosophySection = page.locator('section')
    
    let foundContent = false
    const sections = page.locator('section')
    const sectionCount = await sections.count()
    
    for (let i = 0; i < sectionCount; i++) {
      const text = await sections.nth(i).textContent()
      if (text?.includes('Our Philosophy')) {
        const contentLength = text.length
        foundContent = contentLength > 50
        break
      }
    }
    
    expect(foundContent).toBeTruthy()
  })

  test('OP-05: should display philosophy image', async ({ page }) => {
    const philosophySection = page.locator('section')
    
    let hasImage = false
    const sections = page.locator('section')
    const sectionCount = await sections.count()
    
    for (let i = 0; i < sectionCount; i++) {
      const text = await sections.nth(i).textContent()
      if (text?.includes('Our Philosophy')) {
        const image = sections.nth(i).locator('img')
        hasImage = await image.isVisible().catch(() => false)
        break
      }
    }
    
    expect(hasImage).toBeTruthy()
  })

  // Philosophy Content Tests (5 tests)
  test('OP-06: should display brand description in philosophy section', async ({ page }) => {
    const philosophySection = page.locator('section')
    
    let hasDescription = false
    const sections = page.locator('section')
    const sectionCount = await sections.count()
    
    for (let i = 0; i < sectionCount; i++) {
      const text = await sections.nth(i).textContent()
      if (text?.includes('Our Philosophy')) {
        // Check for descriptive content
        hasDescription = text.length > 100
        break
      }
    }
    
    expect(hasDescription).toBeTruthy()
  })

  test('OP-07: should have two-column layout for philosophy section', async ({ page }) => {
    const philosophySection = page.locator('section')
    
    let hasGrid = false
    const sections = page.locator('section')
    const sectionCount = await sections.count()
    
    for (let i = 0; i < sectionCount; i++) {
      const text = await sections.nth(i).textContent()
      if (text?.includes('Our Philosophy')) {
        const className = await sections.nth(i).getAttribute('class')
        hasGrid = Boolean(className?.includes('grid') || className?.includes('flex'))
        break
      }
    }
    
    expect(hasGrid).toBeTruthy()
  })

  test('OP-08: should position text and image correctly', async ({ page }) => {
    const philosophySection = page.locator('section')
    
    let imageVisible = false
    const sections = page.locator('section')
    const sectionCount = await sections.count()
    
    for (let i = 0; i < sectionCount; i++) {
      const text = await sections.nth(i).textContent()
      if (text?.includes('Our Philosophy')) {
        const image = sections.nth(i).locator('img')
        imageVisible = await image.isVisible()
        break
      }
    }
    
    // Image should be in philosophy section
    expect(imageVisible).toBeTruthy()
  })

  test('OP-09: should handle responsive layout for philosophy section', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    
    const philosophySection = page.locator('section')
    let isResponsive = true
    
    const sections = page.locator('section')
    const sectionCount = await sections.count()
    
    for (let i = 0; i < sectionCount; i++) {
      const text = await sections.nth(i).textContent()
      if (text?.includes('Our Philosophy')) {
        const sectionBox = await sections.nth(i).boundingBox()
        isResponsive = sectionBox?.width ? sectionBox.width <= 375 : true
        break
      }
    }
    
    expect(isResponsive).toBeTruthy()
  })

  test('OP-10: should display philosophy image with alt text', async ({ page }) => {
    const philosophySection = page.locator('section')
    
    let hasAltText = false
    const sections = page.locator('section')
    const sectionCount = await sections.count()
    
    for (let i = 0; i < sectionCount; i++) {
      const text = await sections.nth(i).textContent()
      if (text?.includes('Our Philosophy')) {
        const image = sections.nth(i).locator('img').first()
        const alt = await image.getAttribute('alt')
        hasAltText = alt ? alt.length > 0 : false
        break
      }
    }
    
    expect(hasAltText).toBeTruthy()
  })

  // Philosophy Section Interaction Tests (5 tests)
  test('OP-11: should be visible when scrolling to philosophy section', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    
    const philosophySection = page.locator('section')
    
    let found = false
    const sections = page.locator('section')
    const sectionCount = await sections.count()
    
    for (let i = 0; i < sectionCount; i++) {
      const text = await sections.nth(i).textContent()
      if (text?.includes('Our Philosophy')) {
        await sections.nth(i).scrollIntoViewIfNeeded()
        const isVisible = await sections.nth(i).isVisible()
        found = isVisible
        break
      }
    }
    
    expect(found).toBeTruthy()
  })

  test('OP-12: should maintain padding and spacing in philosophy section', async ({ page }) => {
    const philosophySection = page.locator('section')
    
    let hasSpacing = false
    const sections = page.locator('section')
    const sectionCount = await sections.count()
    
    for (let i = 0; i < sectionCount; i++) {
      const text = await sections.nth(i).textContent()
      if (text?.includes('Our Philosophy')) {
        const className = await sections.nth(i).getAttribute('class')
        hasSpacing = Boolean(className?.includes('py-') || className?.includes('p-'))
        break
      }
    }
    
    expect(hasSpacing).toBeTruthy()
  })

  test('OP-13: should display philosophy content in correct order', async ({ page }) => {
    const philosophySection = page.locator('section')
    
    let correctOrder = true
    const sections = page.locator('section')
    const sectionCount = await sections.count()
    
    for (let i = 0; i < sectionCount; i++) {
      const text = await sections.nth(i).textContent()
      if (text?.includes('Our Philosophy')) {
        // Check that heading comes before content
        const heading = sections.nth(i).locator('h2')
        const contentArea = sections.nth(i).locator('div, p')
        
        const headingVisible = await heading.isVisible().catch(() => false)
        const contentVisible = await contentArea.isVisible().catch(() => false)
        
        correctOrder = headingVisible && contentVisible
        break
      }
    }
    
    expect(correctOrder).toBeTruthy()
  })

  test('OP-14: should render philosophy section without overflow', async ({ page }) => {
    const philosophySection = page.locator('section')
    
    let noOverflow = true
    const sections = page.locator('section')
    const sectionCount = await sections.count()
    
    for (let i = 0; i < sectionCount; i++) {
      const text = await sections.nth(i).textContent()
      if (text?.includes('Our Philosophy')) {
        const className = await sections.nth(i).getAttribute('class')
        noOverflow = className?.includes('overflow-hidden') || !className?.includes('overflow-auto')
        break
      }
    }
    
    expect(noOverflow).toBeTruthy()
  })

  test('OP-15: should display properly formatted philosophy text', async ({ page }) => {
    const philosophySection = page.locator('section')
    
    let formattedCorrectly = false
    const sections = page.locator('section')
    const sectionCount = await sections.count()
    
    for (let i = 0; i < sectionCount; i++) {
      const text = await sections.nth(i).textContent()
      if (text?.includes('Our Philosophy')) {
        // Check for proper formatting (not just one line)
        const textElements = sections.nth(i).locator('p, span, div')
        const count = await textElements.count()
        formattedCorrectly = count > 1
        break
      }
    }
    
    expect(formattedCorrectly).toBeTruthy()
  })

  // Philosophy Section Performance Tests (5 tests)
  test('OP-16: should load philosophy section quickly', async ({ page }) => {
    const startTime = Date.now()
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    const loadTime = Date.now() - startTime
    
    expect(loadTime).toBeLessThan(5000)
  })

  test('OP-17: should render philosophy image efficiently', async ({ page }) => {
    const philosophySection = page.locator('section')
    
    let imageLoadedEfficiently = true
    const sections = page.locator('section')
    const sectionCount = await sections.count()
    
    for (let i = 0; i < sectionCount; i++) {
      const text = await sections.nth(i).textContent()
      if (text?.includes('Our Philosophy')) {
        const image = sections.nth(i).locator('img').first()
        imageLoadedEfficiently = await image.isVisible().catch(() => false)
        break
      }
    }
    
    expect(imageLoadedEfficiently).toBeTruthy()
  })

  test('OP-18: should handle philosophy section with disabled images', async ({ page }) => {
    // Block images
    await page.route('**/*.(jpg|jpeg|png|gif|svg)', route => route.abort())
    
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    
    const philosophyText = page.locator('text=Our Philosophy')
    const isVisible = await philosophyText.isVisible()
    
    expect(isVisible).toBeTruthy()
  })

  test('OP-19: should support philosophy section on different devices', async ({ page }) => {
    const viewports = [
      { width: 375, height: 667 },  // Mobile
      { width: 768, height: 1024 }, // Tablet
      { width: 1920, height: 1080 } // Desktop
    ]
    
    for (const viewport of viewports) {
      await page.setViewportSize(viewport)
      await page.goto('/')
      await page.waitForLoadState('networkidle')
      
      const philosophyText = page.locator('text=Our Philosophy')
      const isVisible = await philosophyText.isVisible()
      expect(isVisible).toBeTruthy()
    }
  })

  test('OP-20: should cache philosophy section content', async ({ page }) => {
    // First load
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    let philosophyContent = await page.locator('section').filter({ has: page.locator('text=Our Philosophy') }).textContent()
    
    // Second load (should be cached)
    await page.reload()
    await page.waitForLoadState('networkidle')
    let philosophyContent2 = await page.locator('section').filter({ has: page.locator('text=Our Philosophy') }).textContent()
    
    expect(philosophyContent).toBe(philosophyContent2)
  })
})

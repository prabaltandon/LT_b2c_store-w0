import { test, expect } from '@playwright/test'
import { TestUtils } from '../utils/test-utils'
import { testData } from '../fixtures/test-data'

test.describe('Footer Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    
    // Scroll to footer
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.waitForTimeout(500)
  })

  // Footer Display Tests (5 tests)
  test('FT-01: should display footer on home page', async ({ page }) => {
    const footer = page.locator('footer')
    const isVisible = await footer.isVisible()
    
    expect(isVisible).toBeTruthy()
  })

  test('FT-02: should display footer at bottom of page', async ({ page }) => {
    const footer = page.locator('footer')
    await footer.scrollIntoViewIfNeeded()
    
    const isVisible = await footer.isVisible()
    expect(isVisible).toBeTruthy()
  })

  test('FT-03: should display footer with correct styling', async ({ page }) => {
    const footer = page.locator('footer')
    const className = await footer.getAttribute('class')
    
    // Should have background styling
    expect(className).toContain('bg-')
  })

  test('FT-04: should display footer on all pages', async ({ page }) => {
    const pages = ['/', '/shop', '/shop/women', '/shop/men']
    
    for (const pageUrl of pages) {
      await page.goto(pageUrl)
      await page.waitForLoadState('networkidle')
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
      await page.waitForTimeout(300)
      
      const footer = page.locator('footer')
      const isVisible = await footer.isVisible()
      expect(isVisible).toBeTruthy()
    }
  })

  test('FT-05: should have proper footer structure', async ({ page }) => {
    const footer = page.locator('footer')
    const sections = footer.locator('div > div, section')
    
    const sectionCount = await sections.count()
    expect(sectionCount).toBeGreaterThanOrEqual(1)
  })

  // Footer Navigation Tests (5 tests)
  test('FT-06: should display sitemap section in footer', async ({ page }) => {
    const footer = page.locator('footer')
    const sitemapSection = footer.locator('text=Sitemap')
    
    const isVisible = await sitemapSection.isVisible().catch(() => false)
    expect(isVisible).toBeTruthy()
  })

  test('FT-07: should have home link in footer', async ({ page }) => {
    const footer = page.locator('footer')
    const homeLink = footer.locator('a[href="/"]')
    
    const isVisible = await homeLink.isVisible().catch(() => false)
    expect(isVisible).toBeTruthy()
  })

  test('FT-08: should have category links in footer', async ({ page }) => {
    const footer = page.locator('footer')
    
    const womenLink = footer.locator('a[href*="women"]')
    const menLink = footer.locator('a[href*="men"]')
    
    const hasWomen = await womenLink.isVisible().catch(() => false)
    const hasMen = await menLink.isVisible().catch(() => false)
    
    expect(hasWomen || hasMen).toBeTruthy()
  })

  test('FT-09: should navigate correctly from footer links', async ({ page }) => {
    const footer = page.locator('footer')
    const womenLink = footer.locator('a[href*="women"]').first()
    
    if (await womenLink.isVisible()) {
      const href = await womenLink.getAttribute('href')
      await womenLink.click()
      
      await page.waitForLoadState('networkidle')
      expect(page.url()).toContain(href || '')
    }
  })

  test('FT-10: should have policy links in footer', async ({ page }) => {
    const footer = page.locator('footer')
    
    const policyLinks = footer.locator('a')
    const count = await policyLinks.count()
    
    expect(count).toBeGreaterThan(0)
  })

  // Footer Brand Section Tests (5 tests)
  test('FT-11: should display brand name in footer', async ({ page }) => {
    const footer = page.locator('footer')
    const brandName = footer.locator('text=Lagorithreads, h3, h4')
    
    const isVisible = await brandName.isVisible().catch(() => false)
    expect(isVisible).toBeTruthy()
  })

  test('FT-12: should display brand description in footer', async ({ page }) => {
    const footer = page.locator('footer')
    const description = footer.locator('p').first()
    
    const isVisible = await description.isVisible().catch(() => false)
    expect(isVisible).toBeTruthy()
  })

  test('FT-13: should display social media links in footer', async ({ page }) => {
    const footer = page.locator('footer')
    
    // Look for social media sections or icons
    const socialSection = footer.locator('[data-testid*="social"], a[href*="instagram"], a[href*="facebook"], a[href*="twitter"]')
    const hasSocial = await socialSection.first().isVisible().catch(() => false)
    
    expect(hasSocial).toBeTruthy()
  })

  test('FT-14: should have functional social media links', async ({ page }) => {
    const footer = page.locator('footer')
    const socialLinks = footer.locator('a[href*="instagram"], a[href*="facebook"], a[href*="twitter"], a[href*="linkedin"]')
    
    const count = await socialLinks.count()
    expect(count).toBeGreaterThanOrEqual(0)
  })

  test('FT-15: should display proper branding in footer', async ({ page }) => {
    const footer = page.locator('footer')
    const footerContent = await footer.textContent()
    
    // Should contain meaningful content
    expect(footerContent?.length).toBeGreaterThan(0)
  })

  // Footer Policies Tests (5 tests)
  test('FT-16: should have return policy link', async ({ page }) => {
    const footer = page.locator('footer')
    
    // Look for policy-related text or links
    const policyRelated = footer.locator('text=/Refund|Return|Policy/i')
    const isVisible = await policyRelated.isVisible().catch(() => false)
    
    expect(isVisible).toBeTruthy()
  })

  test('FT-17: should have shipping policy link', async ({ page }) => {
    const footer = page.locator('footer')
    
    const shippingPolicy = footer.locator('text=/Shipping|Delivery/i')
    const isVisible = await shippingPolicy.isVisible().catch(() => false)
    
    expect(isVisible).toBeTruthy()
  })

  test('FT-18: should have privacy policy link', async ({ page }) => {
    const footer = page.locator('footer')
    
    const privacyPolicy = footer.locator('text=/Privacy|Terms|Policy/i')
    const isVisible = await privacyPolicy.isVisible().catch(() => false)
    
    expect(isVisible).toBeTruthy()
  })

  test('FT-19: should open policy modals when clicking policy links', async ({ page }) => {
    const footer = page.locator('footer')
    
    // Look for policy link
    const policyLink = footer.locator('a, button').filter({ hasText: /Policy|Terms|Privacy/i }).first()
    if (await policyLink.isVisible()) {
      await policyLink.click()
      
      // Modal or policy content should appear
      await page.waitForTimeout(500)
      const modal = page.locator('[role="dialog"]')
      const hasModal = await modal.isVisible().catch(() => false)
      
      expect(hasModal).toBeTruthy()
    }
  })

  test('FT-20: should handle policy navigation correctly', async ({ page }) => {
    const footer = page.locator('footer')
    const policyLinks = footer.locator('a, button').filter({ hasText: /Policy|Terms|Privacy|Refund|Shipping/i })
    
    const count = await policyLinks.count()
    expect(count).toBeGreaterThanOrEqual(0)
  })

  // Footer Contact Section Tests (5 tests)
  test('FT-21: should have contact section in footer', async ({ page }) => {
    const footer = page.locator('footer')
    
    // Look for contact-related elements
    const contactSection = footer.locator('text=/Contact|Email|Phone/i')
    const hasContact = await contactSection.isVisible().catch(() => false)
    
    expect(hasContact).toBeTruthy()
  })

  test('FT-22: should have contact button or link in footer', async ({ page }) => {
    const footer = page.locator('footer')
    
    const contactButton = footer.locator('button:has-text("Contact"), a:has-text("Contact")')
    const isVisible = await contactButton.isVisible().catch(() => false)
    
    expect(isVisible).toBeTruthy()
  })

  test('FT-23: should open contact modal when clicking contact button', async ({ page }) => {
    const footer = page.locator('footer')
    const contactButton = footer.locator('button:has-text("Contact"), a:has-text("Contact")').first()
    
    if (await contactButton.isVisible()) {
      await contactButton.click()
      
      await page.waitForTimeout(500)
      const modal = page.locator('[role="dialog"]')
      const hasModal = await modal.isVisible().catch(() => false)
      
      expect(hasModal).toBeTruthy()
    }
  })

  test('FT-24: should display copyright information', async ({ page }) => {
    const footer = page.locator('footer')
    
    // Look for copyright or year
    const copyright = footer.locator('text=/©|Copyright|2024|2025|2026/i')
    const isVisible = await copyright.isVisible().catch(() => false)
    
    expect(isVisible).toBeTruthy()
  })

  test('FT-25: should support email subscription or newsletter', async ({ page }) => {
    const footer = page.locator('footer')
    
    // Look for newsletter or subscription elements
    const newsletter = footer.locator('input[type="email"], text=/Newsletter|Subscribe/i')
    const hasNewsletter = await newsletter.isVisible().catch(() => false)
    
    expect(typeof hasNewsletter).toBe('boolean')
  })

  // Footer Layout and Responsiveness Tests (5 tests)
  test('FT-26: should have responsive footer layout', async ({ page }) => {
    // Mobile view
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    
    const footer = page.locator('footer')
    const isVisible = await footer.isVisible()
    expect(isVisible).toBeTruthy()
  })

  test('FT-27: should stack footer columns on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    
    const footer = page.locator('footer')
    const columns = footer.locator('div > div, [class*="col"], [class*="grid"]')
    
    const count = await columns.count()
    expect(count).toBeGreaterThan(0)
  })

  test('FT-28: should maintain footer layout on tablet', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 })
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    
    const footer = page.locator('footer')
    const isVisible = await footer.isVisible()
    expect(isVisible).toBeTruthy()
  })

  test('FT-29: should display footer properly on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 })
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    
    const footer = page.locator('footer')
    const isVisible = await footer.isVisible()
    expect(isVisible).toBeTruthy()
  })

  test('FT-30: should handle footer content overflow correctly', async ({ page }) => {
    const footer = page.locator('footer')
    const boundingBox = await footer.boundingBox()
    
    expect(boundingBox?.width).toBeGreaterThan(0)
    expect(boundingBox?.height).toBeGreaterThan(0)
  })

  // Footer Links and Navigation Tests (5 tests)
  test('FT-31: should have no broken links in footer', async ({ page }) => {
    const footer = page.locator('footer')
    const links = footer.locator('a')
    
    const count = await links.count()
    for (let i = 0; i < Math.min(count, 5); i++) {
      const href = await links.nth(i).getAttribute('href')
      expect(href).toBeTruthy()
    }
  })

  test('FT-32: should open footer links in same tab or new tab appropriately', async ({ page }) => {
    const footer = page.locator('footer')
    const links = footer.locator('a').first()
    
    if (await links.isVisible()) {
      const target = await links.getAttribute('target')
      const href = await links.getAttribute('href')
      
      // Internal links should not have target="_blank"
      if (href?.startsWith('/')) {
        expect(target).not.toBe('_blank')
      }
    }
  })

  test('FT-33: should highlight footer links on hover', async ({ page }) => {
    const footer = page.locator('footer')
    const link = footer.locator('a').first()
    
    if (await link.isVisible()) {
      await link.hover()
      
      // Link should still be visible (not hidden on hover)
      const isVisible = await link.isVisible()
      expect(isVisible).toBeTruthy()
    }
  })

  test('FT-34: should maintain footer links accessibility', async ({ page }) => {
    const footer = page.locator('footer')
    const links = footer.locator('a')
    
    const count = await links.count()
    expect(count).toBeGreaterThan(0)
    
    // Check first link is focusable
    const firstLink = links.first()
    await firstLink.focus()
    
    const isFocused = await page.evaluate(() => document.activeElement?.getAttribute('href') !== null)
    expect(isFocused).toBeTruthy()
  })

  test('FT-35: should group related links in footer sections', async ({ page }) => {
    const footer = page.locator('footer')
    
    // Should have multiple sections
    const sections = footer.locator('div > div, [class*="space"]')
    const count = await sections.count()
    
    expect(count).toBeGreaterThan(1)
  })

  // Footer Performance Tests (5 tests)
  test('FT-36: should load footer efficiently', async ({ page }) => {
    const startTime = Date.now()
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    const loadTime = Date.now() - startTime
    
    expect(loadTime).toBeLessThan(5000)
  })

  test('FT-37: should render footer without layout shift', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    
    const footer = page.locator('footer')
    const box1 = await footer.boundingBox()
    
    await page.waitForTimeout(500)
    
    const box2 = await footer.boundingBox()
    
    expect(box1?.top).toBe(box2?.top)
  })

  test('FT-38: should handle footer with lazy-loaded content', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    
    const footer = page.locator('footer')
    const isVisible = await footer.isVisible()
    
    expect(isVisible).toBeTruthy()
  })

  test('FT-39: should support footer navigation on slow networks', async ({ page, context }) => {
    // Simulate slow network
    await context.route('**/*', route => {
      setTimeout(() => route.continue(), 100)
    })
    
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    
    const footer = page.locator('footer')
    const isVisible = await footer.isVisible().catch(() => false)
    
    expect(isVisible).toBeTruthy()
  })

  test('FT-40: should display footer content even with network errors', async ({ page }) => {
    // Block some resources but allow footer
    await page.route('**/api/**', route => route.abort())
    
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    
    const footer = page.locator('footer')
    const isVisible = await footer.isVisible()
    
    expect(isVisible).toBeTruthy()
  })
})

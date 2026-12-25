# Playwright Test Suite

Comprehensive end-to-end testing setup for the B2C Clothing Website using Playwright.

## Setup

### Installation

1. Install dependencies:
\`\`\`bash
npm install
\`\`\`

Playwright is already included in package.json dependencies.

2. Install Playwright browsers:
\`\`\`bash
npx playwright install
\`\`\`

## Running Tests

### Local Development

**Run all tests in headless mode:**
\`\`\`bash
npm test
\`\`\`

**Run tests with browser visible (headed mode):**
\`\`\`bash
npm run test:headed
\`\`\`

**Run tests in debug mode (interactive):**
\`\`\`bash
npm run test:debug
\`\`\`

**Run tests in UI mode (with visual test editor):**
\`\`\`bash
npm run test:ui
\`\`\`

### Run Specific Test Suites

\`\`\`bash
# Collections tests
npx playwright test e2e/tests/collections.spec.ts

# Philosophy section tests
npx playwright test e2e/tests/philosophy.spec.ts

# Footer tests
npx playwright test e2e/tests/footer.spec.ts

# Products tests
npx playwright test e2e/tests/products.spec.ts

# Authentication tests
npx playwright test e2e/tests/auth.spec.ts

# Checkout tests
npx playwright test e2e/tests/checkout.spec.ts

# Account tests
npx playwright test e2e/tests/account.spec.ts
\`\`\`

### Run Specific Test

\`\`\`bash
# Run a single test by name
npx playwright test e2e/tests/collections.spec.ts -g "CO-01"
npx playwright test e2e/tests/philosophy.spec.ts -g "OP-05"
npx playwright test e2e/tests/footer.spec.ts -g "FT-15"
\`\`\`

### Browser-Specific Testing

**Run tests only on Chromium:**
\`\`\`bash
npm run test:chrome
\`\`\`

**Run tests only on Firefox:**
\`\`\`bash
npm run test:firefox
\`\`\`

**Run tests only on WebKit:**
\`\`\`bash
npm run test:webkit
\`\`\`

### View Test Reports

After running tests, view the HTML report:
\`\`\`bash
npm run test:report
\`\`\`

This opens an interactive HTML report showing test results, videos, and traces.

## Test Structure

\`\`\`
e2e/
├── fixtures/
│   ├── auth.fixture.ts          # Authentication setup
│   └── test-data.ts              # Test data and selectors
├── utils/
│   └── test-utils.ts             # Reusable test utilities
└── tests/
    ├── auth.spec.ts              # Authentication tests
    ├── products.spec.ts           # Product catalog tests
    ├── checkout.spec.ts           # Checkout flow tests
    ├── account.spec.ts            # Account and orders tests
    ├── collections.spec.ts        # Collections tests (NEW)
    ├── philosophy.spec.ts         # Our Philosophy section tests (NEW)
    └── footer.spec.ts             # Footer tests (NEW)
\`\`\`

## Test Coverage

### Collections Tests (25 tests)
- Collections display and visibility (5 tests)
- Collections navigation flow (5 tests)
- Collection product listing (5 tests)
- Collections filtering and sorting (5 tests)
- Collections performance (5 tests)
- **Test IDs:** CO-01 through CO-25

### Our Philosophy Section Tests (20 tests)
- Philosophy section display and styling (5 tests)
- Philosophy content rendering (5 tests)
- Philosophy layout and responsiveness (5 tests)
- Philosophy section performance (5 tests)
- **Test IDs:** OP-01 through OP-20

### Footer Tests (40 tests)
- Footer display and structure (5 tests)
- Footer navigation and links (5 tests)
- Footer policies and contact (5 tests)
- Footer layout and responsiveness (5 tests)
- Footer performance (5 tests)
- Footer links and navigation (5 tests)
- Footer content and styling (5 tests)
- **Test IDs:** FT-01 through FT-40

### Authentication Tests (5 tests)
- Sign-in button visibility
- Protected route redirection
- Account page navigation
- User profile display
- Session expiration handling

### Product Catalog Tests (30 tests)
- Product list display (5 tests)
- Product interaction (5 tests)
- Category navigation (5 tests)
- Sorting and filtering (5 tests)
- Product detail display (5 tests)
- Performance tests (5 tests)
- **Test IDs:** PD-01 through PD-30

### Checkout Flow Tests (8 tests)
- Checkout form display
- Mobile number entry
- Mobile number validation
- Address selection
- Order summary
- Payment method selection
- Place order button state
- Checkout error handling

### Account and Orders Tests (9 tests)
- Account page display
- Settings navigation
- Mobile number display
- Mobile number editing
- Orders page navigation
- Order history list
- Order details and status
- Navigation between pages

**Total: 135+ test cases**

## Test Data

All test data is centralized in `e2e/fixtures/test-data.ts`:
- Valid and invalid user credentials
- Test addresses
- Sample products
- Payment test data
- Commonly used selectors

### New Selectors Added

\`\`\`typescript
// Collections
collectionCard: '[data-testid="collection-card"]'
collectionTitle: '[data-testid="collection-title"]'
collectionImage: '[data-testid="collection-card"] img'
shopNowButton: 'button:has-text("Shop Now"), a:has-text("Shop Now")'
collectionLink: 'a[href*="/shop/collection/"]'

// Philosophy Section
philosophySection: 'section:has-text("Our Philosophy")'
philosophyTitle: 'h2:has-text("Our Philosophy")'
philosophyContent: 'section:has-text("Our Philosophy") p, section:has-text("Our Philosophy") div'
philosophyImage: 'section:has-text("Our Philosophy") img'

// Footer
footer: 'footer'
footerLink: 'footer a'
footerBrand: 'footer h3, footer h4'
footerDescription: 'footer p'
footerSocial: 'footer a[href*="instagram"], footer a[href*="facebook"], footer a[href*="twitter"]'
contactButton: 'footer button:has-text("Contact"), footer a:has-text("Contact")'
policyLink: 'footer a:has-text("Policy"), footer a:has-text("Terms"), footer a:has-text("Privacy")'
sitemapSection: 'footer text=Sitemap'
\`\`\`

## Utilities

Test utilities in `e2e/utils/test-utils.ts` provide:
- Auth mocking (`mockAuthUser`)
- Wait functions (`waitForElement`)
- Form filling (`fillForm`)
- Navigation (`navigateAndWait`)
- API interception (`interceptAPI`)
- Assertions (`expectElementText`, `expectElementVisible`)
- Dialog handling (`handleDialog`)

## Configuration

**playwright.config.ts** includes:
- Base URL configuration
- Retry settings (0 for local, 2 for CI)
- Parallel execution settings
- Screenshot and video capture on failure
- HTML, JSON, and JUnit report formats
- Multiple browser projects

## CI/CD Integration

GitHub Actions workflow (`.github/workflows/playwright.yml`) runs:
- Tests on push to main/develop
- Tests on pull requests
- Multiple browser matrix
- Artifact uploads for reports
- PR comments with test results

### Required GitHub Secrets

Add these secrets to your GitHub repository settings:
- `NEXT_PUBLIC_SANITY_PROJECT_ID`
- `NEXT_PUBLIC_SANITY_DATASET`
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `STRIPE_SECRET_KEY`

## Best Practices

1. **Use data-testid attributes**: Add `data-testid` to elements for reliable selection
2. **Avoid flakiness**: Use proper waits and avoid hard sleeps
3. **Organize tests**: Group related tests in describe blocks
4. **Reuse utilities**: Use TestUtils for common operations
5. **Test critical paths**: Focus on user journeys
6. **Mock external services**: Mock APIs when needed
7. **Keep tests isolated**: Each test should be independent

## Test Naming Convention

Tests follow a consistent naming pattern with prefixes:
- **Collections Tests:** CO-01, CO-02, etc.
- **Philosophy Tests:** OP-01, OP-02, etc.
- **Footer Tests:** FT-01, FT-02, etc.
- **Product Tests:** PD-01, PD-02, etc.
- **Auth Tests:** AT-01, AT-02, etc.
- **Checkout Tests:** CK-01, CK-02, etc.
- **Account Tests:** AC-01, AC-02, etc.

## Debugging

### View test execution:
\`\`\`bash
npm run test:headed
\`\`\`

### Debug specific test:
\`\`\`bash
npx playwright test e2e/tests/collections.spec.ts --debug
\`\`\`

### Debug specific test by ID:
\`\`\`bash
npx playwright test e2e/tests/footer.spec.ts -g "FT-15" --debug
\`\`\`

### Generate trace for debugging:
\`\`\`bash
npx playwright test --trace on
\`\`\`

View traces in trace viewer:
\`\`\`bash
npx playwright show-trace trace/file.zip
\`\`\`

## Performance Tips

- Run tests in parallel (default in Playwright)
- Use `--workers=1` for sequential execution if needed
- Reuse authenticated sessions when possible
- Cache test data between tests
- Use `waitForLoadState('networkidle')` for page loads

## Troubleshooting

### Tests fail locally but pass in CI
- Check environment variables
- Ensure base URL is correct
- Verify test data is accessible
- Check for timing issues

### Tests are flaky
- Add explicit waits for elements
- Use `waitForLoadState` for navigation
- Increase timeout values in config
- Verify selectors are unique and stable

### Port 3000 already in use
- Kill existing process: `lsof -ti:3000 | xargs kill -9`
- Or set different port: `PLAYWRIGHT_BASE_URL=http://localhost:3001`

### Collections tests not finding data-testid
- Ensure collection components have `data-testid="collection-card"`
- Check collection page is rendering products correctly
- Verify product grid is using correct selector

### Philosophy section tests failing
- Ensure "Our Philosophy" heading exists on home page
- Check that philosophy image is being loaded
- Verify responsive classes are applied correctly

### Footer tests failing
- Ensure footer component is on all pages
- Check footer styling classes contain 'bg-'
- Verify footer links are properly formatted
- Check social media links exist and are correct

## Contributing

When adding new tests:
1. Follow existing test patterns
2. Use test-data fixtures
3. Add descriptive test names with ID prefix (e.g., CO-26, OP-21, FT-41)
4. Include error scenarios
5. Document complex test logic
6. Run locally before pushing
7. Update this README with new test coverage info

## Test Execution Examples

\`\`\`bash
# Run all collections tests
npx playwright test e2e/tests/collections.spec.ts

# Run CO-06 test specifically
npx playwright test e2e/tests/collections.spec.ts -g "CO-06"

# Run all philosophy tests with headed browser
npx playwright test e2e/tests/philosophy.spec.ts --headed

# Run footer tests with debug mode
npx playwright test e2e/tests/footer.spec.ts --debug

# Run all tests and generate report
npx playwright test && npx playwright show-report

# Run with specific number of workers
npx playwright test --workers=2
\`\`\`

## Resources

- [Playwright Documentation](https://playwright.dev)
- [Best Practices](https://playwright.dev/docs/best-practices)
- [API Reference](https://playwright.dev/docs/api/class-test)
- [Locators Guide](https://playwright.dev/docs/locators)
- [Assertions Reference](https://playwright.dev/docs/test-assertions)

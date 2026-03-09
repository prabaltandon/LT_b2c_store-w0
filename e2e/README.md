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
    └── account.spec.ts            # Account and orders tests
\`\`\`

## Test Coverage

### Authentication Tests (5 tests)
- Sign-in button visibility
- Protected route redirection
- Account page navigation
- User profile display
- Session expiration handling

### Product Catalog Tests (8 tests)
- Product list display
- Product details (price, name)
- Product filtering
- Product sorting
- Product navigation
- Product reviews
- Out of stock indicators
- Add to cart functionality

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

**Total: 30+ test cases**

## Test Data

All test data is centralized in `e2e/fixtures/test-data.ts`:
- Valid and invalid user credentials
- Test addresses
- Sample products
- Payment test data
- Commonly used selectors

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

## Debugging

### View test execution:
\`\`\`bash
npm run test:headed
\`\`\`

### Debug specific test:
\`\`\`bash
npx playwright test e2e/tests/auth.spec.ts --debug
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

## Contributing

When adding new tests:
1. Follow existing test patterns
2. Use test-data fixtures
3. Add descriptive test names
4. Include error scenarios
5. Document complex test logic
6. Run locally before pushing

## Resources

- [Playwright Documentation](https://playwright.dev)
- [Best Practices](https://playwright.dev/docs/best-practices)
- [API Reference](https://playwright.dev/docs/api/class-test)

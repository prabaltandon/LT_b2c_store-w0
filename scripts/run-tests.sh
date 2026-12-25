#!/bin/bash

# Test runner script for E2E tests
set -e

echo "================================"
echo "Starting E2E Test Suite"
echo "================================"
echo ""

# Run tests with detailed output
echo "Running Playwright tests..."
npm run test -- --reporter=list

echo ""
echo "================================"
echo "Test run completed"
echo "================================"

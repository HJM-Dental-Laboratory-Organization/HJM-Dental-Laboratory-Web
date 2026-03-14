#!/bin/bash

# Local CI/CD Pipeline Runner
# This script runs the same checks as the GitHub Actions CI pipeline locally

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
FRONTEND_DIR="frontend"
FAILED_CHECKS=0
PASSED_CHECKS=0

# Functions
print_header() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}\n"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
    ((PASSED_CHECKS++))
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
    ((FAILED_CHECKS++))
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

# Check if frontend directory exists
if [ ! -d "$FRONTEND_DIR" ]; then
    print_error "Frontend directory not found: $FRONTEND_DIR"
    exit 1
fi

cd "$FRONTEND_DIR"

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    print_header "Installing Dependencies"
    npm ci
    print_success "Dependencies installed"
fi

# Run linting
print_header "Running ESLint"
if npm run lint > /dev/null 2>&1; then
    print_success "ESLint passed"
else
    print_error "ESLint failed"
fi

# Check formatting
print_header "Checking Code Formatting"
if npm run format:check > /dev/null 2>&1; then
    print_success "Prettier check passed"
else
    print_error "Prettier check failed"
    print_warning "Run 'npm run format' to fix formatting"
fi

# Run tests
print_header "Running Tests"
if npm run test:run > /dev/null 2>&1; then
    print_success "Tests passed"
else
    print_error "Tests failed"
fi

# Check coverage
print_header "Checking Test Coverage"
if npm run test:coverage > /dev/null 2>&1; then
    # Extract coverage percentage
    COVERAGE=$(grep -oP '"lines":\s*{\s*"pct":\s*\K[0-9.]+' coverage/coverage-final.json || echo "0")
    if (( $(echo "$COVERAGE >= 80" | bc -l) )); then
        print_success "Coverage is $COVERAGE% (meets 80% requirement)"
    else
        print_warning "Coverage is $COVERAGE% (below 80% requirement)"
    fi
else
    print_error "Coverage check failed"
fi

# Build project
print_header "Building Project"
if npm run build > /dev/null 2>&1; then
    print_success "Build successful"
    
    # Check build size
    BUILD_SIZE=$(du -sh dist/ | cut -f1)
    print_success "Build size: $BUILD_SIZE"
else
    print_error "Build failed"
fi

# Run npm audit
print_header "Running Security Audit"
if npm audit --audit-level=moderate > /dev/null 2>&1; then
    print_success "No security vulnerabilities found"
else
    print_warning "Security vulnerabilities found (see above)"
fi

# Summary
print_header "CI Pipeline Summary"
echo -e "Passed checks: ${GREEN}$PASSED_CHECKS${NC}"
echo -e "Failed checks: ${RED}$FAILED_CHECKS${NC}"

if [ $FAILED_CHECKS -eq 0 ]; then
    echo -e "\n${GREEN}✓ All checks passed!${NC}\n"
    exit 0
else
    echo -e "\n${RED}✗ Some checks failed. Please fix the issues above.${NC}\n"
    exit 1
fi

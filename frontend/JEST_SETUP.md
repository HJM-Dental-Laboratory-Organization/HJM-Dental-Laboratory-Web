# Jest and React Testing Library Setup

## Overview

Jest and React Testing Library have been successfully configured for the HJM Dental Laboratory Management System frontend. This document summarizes the setup and provides quick reference information.

## What Was Installed

### Dependencies

- **jest** (^30.2.0): Testing framework
- **@testing-library/react** (^14.1.0): React component testing utilities
- **@testing-library/jest-dom** (^6.1.5): Jest matchers for DOM assertions
- **@testing-library/user-event** (^14.5.1): User interaction simulation
- **ts-jest** (^29.1.0): TypeScript support for Jest
- **jest-environment-jsdom** (^30.2.0): DOM environment for tests
- **@babel/preset-env** (^7.29.0): Babel preset for modern JavaScript
- **@babel/preset-react** (^7.28.5): Babel preset for React/JSX
- **babel-jest** (^30.2.0): Babel transformer for Jest
- **identity-obj-proxy** (^3.0.0): CSS module mocking

## Configuration Files

### jest.config.cjs

Main Jest configuration file with:

- TypeScript support via ts-jest
- jsdom test environment for DOM testing
- Module name mapping for path aliases
- CSS module mocking
- Setup file configuration
- Coverage collection settings

### jest.setup.cjs

Jest setup file that:

- Imports @testing-library/jest-dom matchers
- Mocks window.matchMedia for responsive design tests
- Mocks IntersectionObserver for lazy loading tests
- Suppresses specific console warnings

### babel.config.js

Babel configuration for:

- Modern JavaScript transformation
- React/JSX support with automatic runtime

## Available Commands

### Run tests in watch mode

```bash
npm test
```

### Run tests once

```bash
npm run test:run
```

### Generate coverage report

```bash
npm run test:coverage
```

### Run specific test file

```bash
npm test -- validation.test.ts
```

### Run tests matching pattern

```bash
npm test -- --testNamePattern="should validate"
```

## Test File Structure

Tests should be co-located with source files using the `.test.ts` or `.test.tsx` suffix:

```
src/
├── utils/
│   ├── validation.ts
│   └── __tests__/
│       └── validation.test.ts
├── components/
│   ├── Button.tsx
│   └── __tests__/
│       └── Button.test.tsx
├── services/
│   ├── authService.ts
│   └── __tests__/
│       └── authService.test.ts
└── hooks/
    ├── usePagination.ts
    └── __tests__/
        └── usePagination.test.ts
```

## Test Utilities

### Custom Render Function

Located in `src/utils/test-utils.tsx`, provides:

- Automatic wrapping with BrowserRouter
- Consistent provider setup for all tests

Usage:

```typescript
import { render, screen } from '@/utils/test-utils';

render(<MyComponent />);
```

## Example Test

```typescript
import { describe, it, expect } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

describe('Button Component', () => {
  it('should render button with text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument();
  });

  it('should call onClick handler when clicked', async () => {
    const handleClick = jest.fn();
    const user = userEvent.setup();

    render(<Button onClick={handleClick}>Click me</Button>);
    await user.click(screen.getByRole('button'));

    expect(handleClick).toHaveBeenCalled();
  });
});
```

## Coverage Goals

Initial coverage thresholds are set to 0% to allow gradual improvement. As tests are added, update the thresholds in `jest.config.cjs`:

```javascript
coverageThreshold: {
  global: {
    branches: 75,
    functions: 80,
    lines: 80,
    statements: 80,
  },
}
```

## Verification

To verify the setup is working:

```bash
npm run test:run
```

Expected output:

```
PASS  src/__tests__/example.test.ts
  Jest Setup Verification
    ✓ should verify Jest is working correctly
    ✓ should perform basic arithmetic
    ✓ should handle string operations
    ✓ should handle array operations
    ✓ should handle object operations

Test Suites: 1 passed, 1 total
Tests:       5 passed, 5 total
```

## Next Steps

1. Create tests for existing components and utilities
2. Gradually increase coverage thresholds
3. Integrate tests into CI/CD pipeline
4. Set up pre-commit hooks to run tests
5. Add E2E tests with Cypress or Playwright

## Troubleshooting

### Issue: "Cannot find module" errors

**Solution**: Check moduleNameMapper in jest.config.cjs

### Issue: "window.matchMedia is not a function"

**Solution**: Already mocked in jest.setup.cjs

### Issue: Tests timeout

**Solution**: Increase timeout or check for unresolved promises

```typescript
it('should load data', async () => {
  // ...
}, 10000) // 10 second timeout
```

### Issue: "act" warnings

**Solution**: Wrap state updates in act()

```typescript
act(() => {
  result.current.setState(newValue)
})
```

## Resources

- [Jest Documentation](https://jestjs.io/)
- [React Testing Library Documentation](https://testing-library.com/react)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
- [TESTING.md](./TESTING.md) - Comprehensive testing guide

## Summary

Jest and React Testing Library are now fully configured and ready for use. The setup includes:

✅ Jest testing framework with TypeScript support
✅ React Testing Library for component testing
✅ jsdom environment for DOM testing
✅ CSS module mocking
✅ Custom render utilities with providers
✅ Example tests demonstrating setup
✅ Comprehensive testing documentation
✅ npm scripts for running tests and coverage

The project is ready for developers to start writing tests for components, services, hooks, and utilities.

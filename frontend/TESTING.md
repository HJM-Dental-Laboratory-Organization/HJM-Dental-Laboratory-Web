# Testing Guide

This document provides guidance on testing the HJM Dental Laboratory Management System frontend.

## Overview

The frontend uses **Jest** as the testing framework and **React Testing Library** for component testing. This combination provides:

- **Jest**: Fast, zero-config testing framework with excellent TypeScript support
- **React Testing Library**: Testing utilities that encourage testing components the way users interact with them

## Setup

### Installation

Jest and React Testing Library are already installed. To verify:

```bash
npm list jest @testing-library/react
```

### Configuration Files

- **jest.config.js**: Main Jest configuration
- **jest.setup.js**: Jest setup file with global mocks and configurations
- **babel.config.js**: Babel configuration for JSX transformation

## Running Tests

### Run all tests (watch mode)
```bash
npm test
```

### Run tests once
```bash
npm run test:run
```

### Run tests with coverage report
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

## Test Structure

### File Organization

Tests are co-located with source files using the `.test.ts` or `.test.tsx` suffix:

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

### Test File Template

```typescript
import { describe, it, expect, vi, beforeEach } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

describe('Feature Name', () => {
  beforeEach(() => {
    // Setup before each test
  });

  it('should do something', () => {
    // Arrange
    const input = 'test';

    // Act
    const result = processInput(input);

    // Assert
    expect(result).toBe('expected');
  });
});
```

## Testing Patterns

### Unit Testing Utilities

Test pure functions with various inputs:

```typescript
describe('isValidEmail', () => {
  it('should validate correct email format', () => {
    expect(isValidEmail('user@example.com')).toBe(true);
  });

  it('should reject invalid email format', () => {
    expect(isValidEmail('invalid.email')).toBe(false);
  });
});
```

### Component Testing

Test components using React Testing Library:

```typescript
describe('Button Component', () => {
  it('should render button with text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument();
  });

  it('should call onClick handler when clicked', async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();

    render(<Button onClick={handleClick}>Click me</Button>);
    await user.click(screen.getByRole('button'));

    expect(handleClick).toHaveBeenCalled();
  });
});
```

### Service Testing

Mock API calls and test service logic:

```typescript
describe('authService', () => {
  it('should return user on successful login', async () => {
    vi.mocked(axios.post).mockResolvedValue({
      data: { user: { id: 1 }, token: 'token' }
    });

    const result = await authService.login('user@example.com', 'password');

    expect(result.user.id).toBe(1);
  });
});
```

### Hook Testing

Test custom hooks using renderHook:

```typescript
describe('usePagination', () => {
  it('should initialize with default values', () => {
    const { result } = renderHook(() => usePagination(10));

    expect(result.current.page).toBe(1);
    expect(result.current.limit).toBe(10);
  });

  it('should navigate to next page', () => {
    const { result } = renderHook(() => usePagination(10));

    act(() => {
      result.current.setTotal(50);
      result.current.nextPage();
    });

    expect(result.current.page).toBe(2);
  });
});
```

## Common Testing Utilities

### Render with Providers

Use the custom render function from `src/utils/test-utils.tsx`:

```typescript
import { render, screen } from '@/utils/test-utils';

// Automatically wraps with BrowserRouter
render(<MyComponent />);
```

### User Interactions

Use `userEvent` for realistic user interactions:

```typescript
import userEvent from '@testing-library/user-event';

const user = userEvent.setup();
await user.click(button);
await user.type(input, 'text');
await user.selectOptions(select, 'option1');
```

### Mocking

Mock functions and modules:

```typescript
// Mock a function
const mockFn = vi.fn();
mockFn.mockReturnValue('value');
mockFn.mockResolvedValue({ data: 'data' });
mockFn.mockRejectedValue(new Error('error'));

// Mock a module
vi.mock('@/services/api', () => ({
  getUser: vi.fn(),
}));
```

### Async Testing

Handle async operations:

```typescript
it('should load data', async () => {
  render(<Component />);

  // Wait for element to appear
  const element = await screen.findByText('Loaded');
  expect(element).toBeInTheDocument();
});
```

## Best Practices

### 1. Test Behavior, Not Implementation

❌ Bad: Testing internal state
```typescript
expect(component.state.isLoading).toBe(false);
```

✅ Good: Testing user-visible behavior
```typescript
expect(screen.getByText('Data loaded')).toBeInTheDocument();
```

### 2. Use Semantic Queries

❌ Bad: Using test IDs for everything
```typescript
screen.getByTestId('submit-button');
```

✅ Good: Using semantic queries
```typescript
screen.getByRole('button', { name: /submit/i });
```

### 3. Test User Interactions

❌ Bad: Directly calling functions
```typescript
component.handleClick();
```

✅ Good: Simulating user interactions
```typescript
const user = userEvent.setup();
await user.click(screen.getByRole('button'));
```

### 4. Keep Tests Focused

Each test should verify one thing:

```typescript
it('should display error message when email is invalid', () => {
  // Test only the error message display
});

it('should disable submit button when form is invalid', () => {
  // Test only the button state
});
```

### 5. Use Descriptive Test Names

```typescript
// ✅ Good
it('should display validation error when email format is invalid')

// ❌ Bad
it('should work')
```

## Coverage Goals

Target coverage thresholds:

- **Statements**: 80%
- **Branches**: 75%
- **Functions**: 80%
- **Lines**: 80%

View coverage report:

```bash
npm run test:coverage
```

## Debugging Tests

### Run single test
```bash
npm test -- validation.test.ts
```

### Run tests matching pattern
```bash
npm test -- --testNamePattern="should validate email"
```

### Debug in VS Code

Add to `.vscode/launch.json`:

```json
{
  "type": "node",
  "request": "launch",
  "name": "Jest Debug",
  "program": "${workspaceFolder}/node_modules/.bin/jest",
  "args": ["--runInBand"],
  "console": "integratedTerminal",
  "internalConsoleOptions": "neverOpen"
}
```

### Print debug info
```typescript
import { screen, debug } from '@testing-library/react';

debug(); // Print entire DOM
debug(screen.getByRole('button')); // Print specific element
```

## Common Issues

### Issue: "Cannot find module" errors

**Solution**: Check moduleNameMapper in jest.config.js

### Issue: "window.matchMedia is not a function"

**Solution**: Already mocked in jest.setup.js

### Issue: Tests timeout

**Solution**: Increase timeout or check for unresolved promises
```typescript
it('should load data', async () => {
  // ...
}, 10000); // 10 second timeout
```

### Issue: "act" warnings

**Solution**: Wrap state updates in act()
```typescript
act(() => {
  result.current.setState(newValue);
});
```

## Resources

- [Jest Documentation](https://jestjs.io/)
- [React Testing Library Documentation](https://testing-library.com/react)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

## Next Steps

1. Create tests for existing components
2. Aim for 80% code coverage
3. Add tests to CI/CD pipeline
4. Review and refactor tests regularly

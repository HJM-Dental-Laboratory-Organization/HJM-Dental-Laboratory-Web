# Authentication Tests

This directory contains comprehensive tests for the authentication feature, covering all aspects of user authentication, authorization, and session management.

## Test Files

### 1. authContext.test.tsx

Tests for the AuthContext and useAuth hook, covering:

- AuthProvider initialization
- Login flow and state management
- Logout functionality
- User registration
- User profile updates
- Token persistence
- Authentication state consistency

**Coverage:**

- Login with valid/invalid credentials
- Token storage and retrieval
- User data persistence
- Logout and state clearing
- Error handling

### 2. authFlows.test.tsx

Integration tests for complete authentication flows:

- Login flow from login page to dashboard
- Role-based access control
- Token persistence across page reloads
- Multiple route protection
- Corrupted data handling
- Edge cases (rapid route changes, empty role arrays)

**Coverage:**

- Protected route access
- Role-based route access
- Session persistence
- Error recovery

### 3. authIntegration.test.tsx

End-to-end integration tests for authentication scenarios:

- Complete login flow
- Complete registration flow
- Role-based access control integration
- Session persistence
- Token management integration
- Error handling and edge cases
- Multiple protected routes
- Authentication state consistency

**Coverage:**

- Full authentication workflows
- Multi-route protection
- Session restoration
- Corrupted data handling

### 4. authEdgeCases.test.tsx

Comprehensive edge case and error scenario tests:

- Storage errors (quota exceeded, access denied)
- Malformed data handling (corrupted JSON, null values, incomplete objects)
- API error scenarios (timeouts, 401/500 errors, malformed responses)
- Concurrent operations (simultaneous logins, race conditions)
- Token edge cases (special characters, very long tokens, empty tokens)
- User data edge cases (missing fields, extra fields, null values)
- State consistency after failures

**Coverage:**

- Error resilience
- Data validation
- Concurrent operation handling
- Edge case scenarios

### 5. authFormValidation.test.tsx

Form validation tests for login and registration:

- Email validation (format, required, special cases)
- Password validation (complexity, length, character requirements)
- Password confirmation matching
- Invitation code validation
- Username validation
- Full name validation
- Real-time validation feedback
- Form-level validation

**Coverage:**

- Input validation
- Error message display
- Real-time feedback
- Form submission handling

### 6. passwordReset.test.tsx

Password reset flow tests:

- Forgot password form
- Reset password form
- Complete password reset flow
- Error handling
- Loading states

**Coverage:**

- Password reset request
- Token validation
- Password complexity validation
- Success/error messaging

### 7. tokenManagement.test.ts

Token management service tests:

- Token storage and retrieval
- Token clearing
- Refresh token handling
- Token expiration checking
- Token decoding
- Memory vs localStorage management
- Error handling

**Coverage:**

- Token lifecycle
- Token persistence
- Token expiration
- Refresh token flow

### 8. authService.test.ts

Authentication service tests:

- Login functionality
- Registration functionality
- Logout functionality
- Password reset flows
- Current user fetching
- Token refresh
- Token verification
- Error handling

**Coverage:**

- API integration
- Token management
- User data management
- Error handling

## Component Tests

### LoginForm.test.tsx

Tests for the LoginForm component:

- Form rendering
- Email validation
- Password validation
- Form submission
- Loading states
- Error handling
- Field blur validation
- Accessibility

### RegisterForm.test.tsx

Tests for the RegisterForm component:

- Form rendering
- Invitation code validation
- Email validation
- Password validation
- Password confirmation
- Username validation
- Full name validation
- Form submission
- Error handling

### ForgotPasswordForm.test.tsx

Tests for the ForgotPasswordForm component:

- Form rendering
- Email validation
- Form submission
- Error handling
- Loading states

### ResetPasswordForm.test.tsx

Tests for the ResetPasswordForm component:

- Form rendering
- Password validation
- Password confirmation
- Form submission
- Error handling
- Loading states

### ProtectedRoute.test.tsx

Tests for the ProtectedRoute component:

- Loading state
- Unauthenticated user redirect
- Authenticated user access
- Edge cases

## Test Coverage

The authentication test suite covers:

1. **Login Flow** (Requirement 2)
   - Valid credentials
   - Invalid credentials
   - Token storage
   - User data persistence
   - Redirect to dashboard

2. **Registration Flow** (Requirement 3)
   - Invitation code validation
   - Email validation
   - Password complexity
   - User creation
   - Auto-login after registration

3. **Protected Routes** (Requirement 4)
   - Authentication check
   - Redirect to login
   - Token validation
   - Session persistence

4. **Role-Based Access Control** (Requirement 4)
   - Role validation
   - Access denial
   - Multiple role support
   - Menu item hiding

5. **Token Management**
   - Token storage
   - Token retrieval
   - Token expiration
   - Token refresh
   - Token clearing

6. **Session Persistence**
   - localStorage restoration
   - Corrupted data handling
   - Session clearing on logout

7. **Error Handling**
   - Network errors
   - API errors
   - Validation errors
   - Storage errors
   - Malformed data

8. **Form Validation**
   - Email format
   - Password complexity
   - Required fields
   - Field matching
   - Real-time feedback

## Running Tests

Run all authentication tests:

```bash
npm run test:run -- --testPathPatterns="auth"
```

Run specific test file:

```bash
npm run test:run -- src/features/auth/__tests__/authContext.test.tsx
```

Run tests in watch mode:

```bash
npm test -- --testPathPatterns="auth"
```

Run tests with coverage:

```bash
npm run test:coverage -- --testPathPatterns="auth"
```

## Test Patterns

### Mocking

- AuthContext is mocked for component tests
- API calls are mocked using jest.mock
- localStorage is mocked for storage tests
- React Router is mocked for navigation tests

### Setup

- localStorage is cleared before each test
- jest.clearAllMocks() is called before each test
- Mock implementations are reset between tests

### Assertions

- Tests verify state changes
- Tests verify API calls
- Tests verify localStorage updates
- Tests verify navigation
- Tests verify error messages

## Best Practices

1. **Isolation**: Each test is independent and doesn't rely on other tests
2. **Clarity**: Test names clearly describe what is being tested
3. **Coverage**: Tests cover happy paths, error cases, and edge cases
4. **Mocking**: External dependencies are mocked to isolate tests
5. **Cleanup**: Resources are cleaned up after each test
6. **Assertions**: Multiple assertions verify complete behavior

## Future Improvements

1. Add E2E tests using Cypress or Playwright
2. Add performance tests for authentication flows
3. Add security tests for token handling
4. Add accessibility tests for forms
5. Increase coverage for edge cases
6. Add tests for token refresh flow
7. Add tests for session timeout
8. Add tests for concurrent authentication attempts

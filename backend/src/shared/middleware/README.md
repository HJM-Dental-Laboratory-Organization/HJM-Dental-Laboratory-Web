# Middleware Layer Documentation

This directory contains all middleware components for the HJM Dental Laboratory Management System backend. The middleware layer provides cross-cutting concerns like authentication, logging, rate limiting, error handling, and security.

## Overview

The middleware layer implements the following components:

1. **Authentication Middleware** - JWT token verification and role-based access control
2. **Rate Limiting Middleware** - Request throttling for sensitive endpoints
3. **Request Logging Middleware** - Comprehensive request/response logging
4. **Error Handling Middleware** - Standardized error responses and logging
5. **Security Middleware** - Input sanitization, CORS, security headers, and request size limits

## Middleware Components

### 1. Authentication Middleware (`auth.middleware.js`)

Provides JWT-based authentication and authorization.

**Functions:**
- `authenticateToken(req, res, next)` - Verifies JWT token and attaches user to request
- `requireAdmin(req, res, next)` - Ensures user has admin role
- `requireRole(roles)` - Factory function for role-based access control

**Usage:**
```javascript
const { authenticateToken, requireAdmin, requireRole } = require('./middleware');

// Protect endpoint with authentication
router.get('/profile', authenticateToken, profileController.getProfile);

// Require admin role
router.post('/users', authenticateToken, requireAdmin, userController.create);

// Require specific role(s)
router.get('/reports', authenticateToken, requireRole(['admin', 'staff']), reportController.get);
```

**Requirements Validated:** 2.6, 2.7, 2.8

### 2. Rate Limiting Middleware (`rateLimiter.middleware.js`)

Implements rate limiting to prevent abuse and DDoS attacks.

**Rate Limiters:**
- `authRateLimiter` - 3 requests per hour for auth endpoints
- `passwordResetRateLimiter` - 3 requests per hour for password reset
- `generalApiRateLimiter` - 100 requests per 15 minutes for general API
- `createRateLimiter(options)` - Factory for custom rate limiters

**Usage:**
```javascript
const { authRateLimiter, generalApiRateLimiter } = require('./middleware');

// Apply to auth routes
router.post('/login', authRateLimiter, authController.login);

// Apply to all API routes
app.use('/api', generalApiRateLimiter);
```

**Features:**
- Returns HTTP 429 when limit exceeded
- Includes Retry-After header
- Logs rate limit violations
- Uses sliding window algorithm

**Requirements Validated:** 9.7, 14.1, 14.2, 14.3, 14.4, 14.6

### 3. Request Logging Middleware (`requestLogger.middleware.js`)

Logs all incoming requests with comprehensive details.

**Functions:**
- `requestLogger(req, res, next)` - Full request/response logging
- `simpleRequestLogger(req, res, next)` - Basic logging for health checks
- `sanitizeSensitiveData(obj)` - Removes sensitive data from logs

**Usage:**
```javascript
const { requestLogger } = require('./middleware');

// Apply to all routes
app.use(requestLogger);
```

**Logged Information:**
- Request method, path, IP address
- User ID (if authenticated)
- Response status code and duration
- Query parameters and body (sanitized)
- User agent

**Sensitive Data Protection:**
- Passwords, tokens, API keys are redacted
- Credit card numbers, SSN are redacted
- Nested objects are recursively sanitized

**Requirements Validated:** 12.1, 12.2, 12.3, 12.7

### 4. Error Handling Middleware (`errorHandler.middleware.js`)

Provides standardized error handling and logging.

**Functions:**
- `errorHandler(err, req, res, next)` - Global error handler
- `notFoundHandler(req, res, next)` - 404 handler for unmatched routes
- `asyncHandler(fn)` - Wraps async functions to catch errors
- `handleUnhandledRejection()` - Process-level rejection handler
- `handleUncaughtException()` - Process-level exception handler

**Usage:**
```javascript
const { errorHandler, notFoundHandler, asyncHandler } = require('./middleware');

// Wrap async route handlers
router.get('/users', asyncHandler(async (req, res) => {
  const users = await userService.getUsers();
  res.json(users);
}));

// Apply error handlers (must be last)
app.use(notFoundHandler);
app.use(errorHandler);
```

**Features:**
- Standardized error response format
- Appropriate HTTP status codes
- Error logging with context
- Production mode protection (hides internal errors)
- Stack trace logging for debugging

**Requirements Validated:** 13.2, 13.3, 13.4, 13.5, 13.6

### 5. Security Middleware (`security.middleware.js`)

Implements security best practices.

**Functions:**
- `configureHelmet()` - Sets security headers using helmet.js
- `configureCors()` - Configures CORS with allowed origins
- `sanitizeInput(req, res, next)` - Sanitizes input to prevent XSS
- `requestSizeLimit(limit)` - Enforces request body size limits
- `securityHeaders(req, res, next)` - Alternative to helmet for custom headers

**Usage:**
```javascript
const { configureHelmet, configureCors, sanitizeInput, requestSizeLimit } = require('./middleware');

// Apply security middleware
app.use(configureHelmet());
app.use(configureCors());
app.use(sanitizeInput);
app.use(requestSizeLimit('10mb'));
```

**Security Headers Set:**
- Content-Security-Policy
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- Strict-Transport-Security (HTTPS enforcement)
- X-XSS-Protection
- Referrer-Policy

**Input Sanitization:**
- Removes `<script>` tags
- Removes event handlers (onclick, onerror, etc.)
- Removes `javascript:` protocol
- Trims whitespace
- Works on body, query, and params

**Requirements Validated:** 15.1, 15.2, 15.3, 15.4, 15.5, 22.1, 22.2, 22.3, 22.4, 22.5, 27.1, 27.2, 27.4

## Middleware Chain Order

The middleware should be applied in the following order:

```javascript
const express = require('express');
const {
  configureHelmet,
  configureCors,
  requestSizeLimit,
  sanitizeInput,
  requestLogger,
  generalApiRateLimiter,
  notFoundHandler,
  errorHandler
} = require('./shared/middleware');

const app = express();

// 1. Security headers (first)
app.use(configureHelmet());

// 2. CORS
app.use(configureCors());

// 3. Body parsing with size limits
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 4. Request size validation
app.use(requestSizeLimit('10mb'));

// 5. Input sanitization
app.use(sanitizeInput);

// 6. Request logging
app.use(requestLogger);

// 7. Rate limiting (for API routes)
app.use('/api', generalApiRateLimiter);

// 8. Application routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
// ... other routes

// 9. 404 handler (after all routes)
app.use(notFoundHandler);

// 10. Error handler (must be last)
app.use(errorHandler);
```

## Testing

All middleware components have comprehensive test coverage:

- **Unit Tests** - Test individual middleware functions in isolation
- **Property-Based Tests** - Test invariants across many inputs using fast-check

### Running Tests

```bash
# Run all middleware tests
npm test -- --testPathPatterns="middleware"

# Run specific test file
npm test -- auth.middleware.test.js

# Run property tests
npm test -- middleware.property.test.js

# Run with coverage
npm test -- --testPathPatterns="middleware" --coverage
```

### Test Coverage

- 58 total tests (50 unit tests + 8 property tests)
- All tests passing
- Coverage includes:
  - Authentication and authorization
  - Rate limiting configuration
  - Request/response logging
  - Error handling and formatting
  - Input sanitization
  - Sensitive data protection

## Property-Based Tests

The middleware layer includes property-based tests that validate universal properties:

1. **Property 4: Protected Endpoint Authentication** - All requests without valid JWT are rejected
2. **Property 40: Rate Limiting Enforcement** - Rate limits are consistently enforced
3. **Property 42: Security Headers Presence** - All inputs are sanitized, sensitive data never logged

## Error Response Format

All errors follow a standardized format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {} // Optional, for validation errors
  }
}
```

## Success Response Format

All successful responses follow this format:

```json
{
  "success": true,
  "data": {
    // Response data
  }
}
```

## Environment Variables

The middleware layer uses the following environment variables:

- `JWT_SECRET` - Secret key for JWT token signing/verification (required)
- `CORS_ORIGINS` - Comma-separated list of allowed origins (default: localhost)
- `NODE_ENV` - Environment mode (development/production)
- `LOG_LEVEL` - Logging level (default: info)

## Integration with Features

Feature modules should use middleware as follows:

```javascript
// features/users/users.routes.js
const express = require('express');
const { authenticateToken, requireAdmin } = require('../../shared/middleware');
const userController = require('./users.controller');

const router = express.Router();

// Public routes (no middleware needed)
router.get('/health', userController.health);

// Protected routes (authentication required)
router.get('/profile', authenticateToken, userController.getProfile);

// Admin-only routes
router.post('/', authenticateToken, requireAdmin, userController.create);
router.delete('/:id', authenticateToken, requireAdmin, userController.delete);

module.exports = router;
```

## Best Practices

1. **Always use `asyncHandler`** for async route handlers to catch errors
2. **Apply authentication before authorization** (authenticateToken before requireAdmin)
3. **Use rate limiting on sensitive endpoints** (login, password reset, etc.)
4. **Never log sensitive data** - use sanitizeSensitiveData helper
5. **Set appropriate rate limits** based on endpoint sensitivity
6. **Use standardized error classes** from shared/utils/errors.js
7. **Test middleware in isolation** before integration

## Future Enhancements

Potential improvements for the middleware layer:

- [ ] Redis-based rate limiting for distributed systems
- [ ] Token refresh mechanism
- [ ] Token blacklist for logout
- [ ] CAPTCHA integration for repeated failures
- [ ] Advanced request throttling based on user tier
- [ ] Metrics collection and monitoring
- [ ] Request ID tracking across services
- [ ] API versioning support

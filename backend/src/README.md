# Backend Source Structure

This directory contains the refactored backend code organized in a feature-based architecture.

## Directory Structure

```
src/
├── features/          # Feature modules (auth, clients, clinics, etc.)
│   └── [feature]/
│       ├── [feature].controller.js
│       ├── [feature].service.js
│       ├── [feature].repository.js
│       ├── [feature].routes.js
│       ├── [feature].validator.js
│       └── [feature].model.js
│
└── shared/           # Shared utilities and infrastructure
    ├── middleware/   # Express middleware (auth, rate limiting, etc.)
    ├── utils/        # Utility functions and helpers
    │   ├── logger.js       # Winston logger with file rotation
    │   ├── errors.js       # Custom error classes
    │   ├── response.js     # Standardized response utilities
    │   └── helpers.js      # Helper functions
    ├── config/       # Configuration files
    └── database/     # Database connection and base repository
```

## Shared Utilities

### Logger (`shared/utils/logger.js`)
Winston-based logger with:
- Console and file transports
- File rotation (10MB max, 5 files)
- Separate error log file
- Exception and rejection handlers
- Configurable log levels via `LOG_LEVEL` env var

### Error Classes (`shared/utils/errors.js`)
Custom error classes for consistent error handling:
- `AppError` - Base error class
- `ValidationError` - Input validation failures (400)
- `AuthenticationError` - Authentication failures (401)
- `AuthorizationError` - Permission denied (403)
- `NotFoundError` - Resource not found (404)
- `DatabaseError` - Database operation failures (500)
- `RateLimitError` - Rate limit exceeded (429)
- `ConflictError` - Resource conflicts (409)

### Response Utilities (`shared/utils/response.js`)
Standardized response formatters:
- `sendSuccess(res, data, statusCode, message)` - Send success response
- `sendError(res, error, req)` - Send error response with logging
- `sendPaginatedResponse(res, data, pagination)` - Send paginated response
- `formatSuccessResponse(data, message)` - Format success object
- `formatErrorResponse(code, message, details)` - Format error object

### Helper Functions (`shared/utils/helpers.js`)
Common utility functions:
- `sanitizeString(str)` - XSS prevention
- `sanitizeObject(obj)` - Recursive object sanitization
- `isValidEmail(email)` - Email validation
- `generateRandomString(length)` - Random string generation
- `removeSensitiveFields(obj, fields)` - Remove sensitive data
- `parsePaginationParams(query)` - Parse pagination params
- `formatMySQLDateTime(date)` - Format dates for MySQL
- `isEmpty(value)` - Check if value is empty

## Usage Examples

### Using the Logger
```javascript
const { logger } = require('./shared/utils');

logger.info('User logged in', { userId: 123 });
logger.error('Database error', { error: err.message });
logger.warn('Rate limit approaching', { ip: req.ip });
```

### Using Error Classes
```javascript
const { ValidationError, NotFoundError } = require('./shared/utils');

// Throw validation error
if (!email) {
  throw new ValidationError('Email is required');
}

// Throw not found error
if (!user) {
  throw new NotFoundError('User');
}
```

### Using Response Utilities
```javascript
const { sendSuccess, sendError } = require('./shared/utils');

// Send success response
sendSuccess(res, userData, 200);

// Send error response
sendError(res, error, req);
```

## Next Steps

1. Create feature modules in `features/` directory
2. Implement middleware in `shared/middleware/`
3. Set up database configuration in `shared/config/`
4. Create base repository in `shared/database/`
5. Implement individual features following the three-layer pattern

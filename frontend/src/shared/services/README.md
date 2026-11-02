# Shared Services

This directory contains shared services used across the frontend application.

## Token Manager (`tokenManager.ts`)

The Token Manager Service provides secure storage, retrieval, and management of JWT authentication tokens. It implements a dual-storage strategy combining localStorage (for persistence) and memory (for performance).

### Features

- **Dual Storage**: Tokens stored in both localStorage (persistent) and memory (fast access)
- **Token Validation**: Check token expiration and time until expiration
- **Token Decoding**: Decode JWT payload without verification (for reading claims)
- **Refresh Token Support**: Manage both access and refresh tokens
- **Error Handling**: Graceful error handling for storage failures
- **Session Restoration**: Restore tokens from storage on app initialization
- **Singleton Pattern**: Single instance across the application

### Core Methods

#### Store and Retrieve Tokens

```typescript
import { tokenManager } from '@/shared/services/tokenManager'

// Store token
tokenManager.storeToken('eyJhbGc...')

// Get token
const token = tokenManager.getToken()

// Check if token exists
if (tokenManager.hasToken()) {
  // User is authenticated
}

// Clear token
tokenManager.clearToken()
```

#### Refresh Token Management

```typescript
// Store refresh token
tokenManager.storeRefreshToken('refresh_token_123')

// Get refresh token
const refreshToken = tokenManager.getRefreshToken()

// Check if refresh token exists
if (tokenManager.hasRefreshToken()) {
  // Can refresh token
}

// Clear refresh token
tokenManager.clearRefreshToken()
```

#### Token Validation

```typescript
// Check if token is expired (includes 60-second buffer)
if (tokenManager.isTokenExpired(token)) {
  // Token needs refresh
}

// Get token expiration date
const expiresAt = tokenManager.getTokenExpiration(token)

// Get seconds until expiration
const secondsLeft = tokenManager.getTimeUntilExpiration(token)
if (secondsLeft && secondsLeft < 300) {
  // Token expires in less than 5 minutes
}
```

#### Token Decoding

```typescript
// Decode JWT payload (without verification)
const payload = tokenManager.decodeToken(token)
if (payload) {
  console.log(`User ID: ${payload.sub}`)
  console.log(`Expires: ${new Date(payload.exp * 1000)}`)
}
```

#### Session Management

```typescript
// Restore tokens from localStorage to memory on app initialization
tokenManager.restoreFromStorage()

// Clear all tokens (both access and refresh)
tokenManager.clearAllTokens()

// Clear memory tokens (but keep localStorage)
tokenManager.clearMemory()
```

### Integration with API Client

The API client automatically uses the Token Manager:

```typescript
// In apiClient.ts request interceptor
const token = tokenManager.getToken()
if (token) {
  config.headers['Authorization'] = `Bearer ${token}`
}

// In apiClient.ts response interceptor
if (status === 401) {
  tokenManager.clearAllTokens()
  window.location.href = '/login'
}
```

### Integration with AuthContext

AuthContext uses Token Manager for token storage:

```typescript
// On login
tokenManager.storeToken(newToken)

// On logout
tokenManager.clearAllTokens()

// On app initialization
tokenManager.restoreFromStorage()
```

### Usage Example

```typescript
import { tokenManager } from '@/shared/services/tokenManager'

// Login flow
const response = await authService.login(email, password)
tokenManager.storeToken(response.token)

// Check token before making requests
const token = tokenManager.getToken()
if (token && tokenManager.isTokenExpired(token)) {
  // Refresh token
  const newResponse = await authService.refreshToken()
  tokenManager.storeToken(newResponse.token)
}

// Logout
tokenManager.clearAllTokens()
window.location.href = '/login'
```

### Testing

The Token Manager includes 68 comprehensive tests covering:

- Token storage and retrieval
- Token expiration checking
- Token decoding
- Error handling
- Session restoration
- Integration scenarios

Run tests with:

```bash
npm test -- tokenManager.test.ts
```

### Security Considerations

- Tokens are stored in localStorage, which is vulnerable to XSS attacks
- Use Content Security Policy (CSP) headers to mitigate XSS
- The `decodeToken()` method does NOT verify the token signature
- For security validation, rely on the backend to verify tokens

For detailed documentation, see [TOKEN_MANAGEMENT.md](./TOKEN_MANAGEMENT.md)

## API Client (`apiClient.ts`)

The API client is a centralized HTTP client built on top of axios that handles all communication with the backend API.

### Features

- **Base Configuration**: Configurable base URL, timeout, and default headers
- **Request Interceptor**: Automatically adds JWT token to Authorization header, generates request IDs for tracking, and logs request details
- **Response Interceptor**: Handles errors, transforms responses to standard format, and logs response details
- **Error Handling**: Comprehensive error handling for all HTTP status codes (400, 401, 403, 404, 429, 500, network errors)
- **Retry Logic**: Automatic retry with exponential backoff for failed requests (3 attempts by default)
- **Token Management**: Automatically reads JWT token from localStorage and includes it in requests
- **Request Tracking**: Generates unique request IDs for debugging and monitoring

### Configuration

The API client reads configuration from environment variables:

```env
# Base URL for backend API
VITE_API_BASE_URL=http://localhost:3000/api

# Request timeout in milliseconds
VITE_API_TIMEOUT=30000

# Token storage key
VITE_TOKEN_KEY=auth_token

# Log level: debug, info, warn, error
VITE_LOG_LEVEL=info
```

### Usage

#### Basic Requests

```typescript
import { api } from '@/shared/services/apiClient'

// GET request
const response = await api.get('/users')
const data = response.data.data // Access the actual data

// POST request
const response = await api.post('/users', { name: 'John', email: 'john@example.com' })

// PUT request
const response = await api.put('/users/1', { name: 'Jane' })

// PATCH request
const response = await api.patch('/users/1', { status: 'active' })

// DELETE request
const response = await api.delete('/users/1')
```

#### With Query Parameters

```typescript
const response = await api.get('/users', {
  params: {
    page: 1,
    limit: 10,
    search: 'john',
  },
})
```

#### Error Handling

```typescript
import { api, ApiError } from '@/shared/services/apiClient'

try {
  const response = await api.post('/users', userData)
  console.log('User created:', response.data.data)
} catch (error) {
  if (error instanceof ApiError) {
    console.error(`Error [${error.code}]: ${error.message}`)
    console.error('Details:', error.details)

    // Handle specific error codes
    switch (error.code) {
      case 'VALIDATION_ERROR':
        // Handle validation errors
        console.error('Validation errors:', error.details)
        break
      case 'UNAUTHORIZED':
        // Handle unauthorized (user will be redirected to login automatically)
        break
      case 'FORBIDDEN':
        // Handle forbidden
        break
      case 'NETWORK_ERROR':
        // Handle network error
        break
      default:
      // Handle other errors
    }
  }
}
```

### Response Format

All successful responses are transformed to a standard format:

```typescript
{
  success: true,
  data: {
    // Actual response data from backend
  },
  meta: {
    requestId: "1234567890-abc123def",
    timestamp: "2024-01-15T10:30:00.000Z"
  }
}
```

### Error Codes

The API client handles the following error codes:

| Code               | Status | Description                                                   |
| ------------------ | ------ | ------------------------------------------------------------- |
| `VALIDATION_ERROR` | 400    | Validation failed - check `details` for field-specific errors |
| `UNAUTHORIZED`     | 401    | Session expired - user is redirected to login automatically   |
| `FORBIDDEN`        | 403    | User lacks permission to perform this action                  |
| `NOT_FOUND`        | 404    | Resource not found                                            |
| `RATE_LIMITED`     | 429    | Too many requests - retry after a delay                       |
| `SERVER_ERROR`     | 500    | Server error - try again later                                |
| `NETWORK_ERROR`    | -      | Network connection failed                                     |
| `UNKNOWN_ERROR`    | -      | Unknown error occurred                                        |

### Request Interceptor

The request interceptor automatically:

1. Generates a unique request ID for tracking
2. Adds the request ID to the `X-Request-ID` header
3. Reads the JWT token from localStorage
4. Adds the token to the `Authorization: Bearer {token}` header
5. Logs request details (method, URL, params, data)

### Response Interceptor

The response interceptor:

1. Logs response details (status, data)
2. Transforms the response to standard format
3. Handles specific HTTP status codes:
   - **401**: Clears token and redirects to login
   - **403**: Returns forbidden error
   - **429**: Returns rate limit error
   - **404**: Returns not found error
   - **400**: Returns validation error with field details
   - **500**: Returns server error
   - **Network errors**: Returns network error

### Retry Logic

The API client automatically retries failed requests with exponential backoff:

- **Max retries**: 3 attempts
- **Base delay**: 1000ms
- **Backoff formula**: `delay = baseDelay * 2^attempt`
- **Retry delays**: 1s, 2s, 4s

Retries are NOT performed for:

- Client errors (4xx) except 429 (rate limit)
- Last attempt

### Logging

The API client logs requests and responses based on the `VITE_LOG_LEVEL` environment variable:

- **debug**: Logs all requests and responses with full details
- **info**: Logs only important information
- **warn**: Logs warnings and errors
- **error**: Logs only errors

Example logs:

```
[API DEBUG] [1234567890-abc123def] GET /api/users
[API DEBUG] [1234567890-abc123def] Response 200
[API WARN] Unauthorized access - redirecting to login
[API ERROR] [1234567890-abc123def] Error 500
```

### Advanced Usage

#### Get Raw Axios Instance

For advanced use cases, you can access the raw axios instance:

```typescript
import { api } from '@/shared/services/apiClient'

const axiosInstance = api.getInstance()
// Use axiosInstance directly for custom configurations
```

#### Custom Request Configuration

```typescript
import { api } from '@/shared/services/apiClient'

const response = await api.get('/users', {
  params: { page: 1 },
  timeout: 5000, // Override default timeout
  headers: { 'X-Custom-Header': 'value' },
})
```

### Testing

The API client is fully tested with 29 unit tests covering:

- Request interceptor (token injection, request ID generation)
- Response interceptor (error handling, response transformation)
- All HTTP methods (GET, POST, PUT, PATCH, DELETE)
- Error handling for all status codes
- Token management
- Configuration

Run tests with:

```bash
npm run test:run -- src/shared/services/apiClient.test.ts
```

### Integration with AuthContext

The API client works seamlessly with the AuthContext:

1. When a user logs in, the token is stored in localStorage
2. The API client automatically reads the token and includes it in requests
3. If a 401 error occurs, the token is cleared and the user is redirected to login
4. The AuthContext can be updated to reflect the logout

### Best Practices

1. **Always handle errors**: Use try-catch blocks and check for ApiError
2. **Use specific error codes**: Handle different error codes appropriately
3. **Don't log sensitive data**: The API client avoids logging tokens and passwords
4. **Use environment variables**: Configure the API client through environment variables
5. **Test error scenarios**: Write tests for error handling in your components
6. **Monitor request IDs**: Use request IDs for debugging and monitoring

### Troubleshooting

#### Token not being sent

- Check that the token is stored in localStorage with the correct key (default: `auth_token`)
- Verify the `VITE_TOKEN_KEY` environment variable matches the storage key
- Check browser console for debug logs

#### Requests timing out

- Increase `VITE_API_TIMEOUT` if requests are taking longer than 30 seconds
- Check network connectivity
- Verify the backend API is running

#### Retries not working

- Check that the error is retryable (not a 4xx client error except 429)
- Verify the `VITE_LOG_LEVEL` is set to `debug` to see retry logs
- Check that the request is not on the last attempt

#### 401 errors not redirecting

- Verify the token is being cleared from localStorage
- Check that the redirect URL `/login` is correct
- Verify the browser allows navigation

## Environment Utility (`../utils/env.ts`)

Helper utility for reading environment variables in both Vite and Node.js environments.

### Usage

```typescript
import { getEnv, envConfig } from '@/shared/utils/env'

// Get individual environment variable
const apiUrl = getEnv('VITE_API_BASE_URL', 'http://localhost:3000/api')

// Use pre-configured environment object
console.log(envConfig.apiBaseUrl)
console.log(envConfig.apiTimeout)
console.log(envConfig.tokenKey)
console.log(envConfig.logLevel)
```

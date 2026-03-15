# Token Management Service

## Overview

The Token Manager Service provides secure storage, retrieval, and management of JWT authentication tokens in the frontend application. It implements a dual-storage strategy combining localStorage (for persistence) and memory (for performance).

## Features

- **Dual Storage**: Tokens stored in both localStorage (persistent) and memory (fast access)
- **Token Validation**: Check token expiration and time until expiration
- **Token Decoding**: Decode JWT payload without verification (for reading claims)
- **Refresh Token Support**: Manage both access and refresh tokens
- **Error Handling**: Graceful error handling for storage failures
- **Session Restoration**: Restore tokens from storage on app initialization
- **Singleton Pattern**: Single instance across the application

## Architecture

### Storage Strategy

```
┌─────────────────────────────────────────┐
│         Token Manager                   │
├─────────────────────────────────────────┤
│                                         │
│  Memory Storage (Fast)                  │
│  ├─ memoryToken                         │
│  └─ memoryRefreshToken                  │
│                                         │
│  localStorage (Persistent)              │
│  ├─ auth_token                          │
│  └─ refresh_token                       │
│                                         │
└─────────────────────────────────────────┘
```

### Token Lifecycle

```
1. Login
   ├─ Store token in localStorage
   ├─ Store token in memory
   └─ Update AuthContext

2. API Requests
   ├─ Get token from memory (fast)
   ├─ Add to Authorization header
   └─ Send request

3. Token Expiration
   ├─ Check expiration on request
   ├─ Refresh if needed
   └─ Update tokens

4. Logout
   ├─ Clear memory tokens
   ├─ Clear localStorage tokens
   ├─ Clear AuthContext
   └─ Redirect to login

5. App Reload
   ├─ Restore tokens from localStorage
   ├─ Restore to memory
   └─ Restore AuthContext
```

## API Reference

### Core Methods

#### `storeToken(token: string): boolean`
Store JWT token in both localStorage and memory.

```typescript
const success = tokenManager.storeToken('eyJhbGc...');
if (success) {
  console.log('Token stored');
}
```

#### `getToken(): string | null`
Retrieve JWT token from memory first, then localStorage.

```typescript
const token = tokenManager.getToken();
if (token) {
  // Use token for API calls
}
```

#### `clearToken(): boolean`
Clear JWT token from both localStorage and memory.

```typescript
tokenManager.clearToken();
// Token is now cleared
```

#### `hasToken(): boolean`
Check if token exists in storage.

```typescript
if (tokenManager.hasToken()) {
  // User is authenticated
}
```

### Refresh Token Methods

#### `storeRefreshToken(token: string): boolean`
Store refresh token in both localStorage and memory.

```typescript
tokenManager.storeRefreshToken('refresh_token_123');
```

#### `getRefreshToken(): string | null`
Retrieve refresh token from memory first, then localStorage.

```typescript
const refreshToken = tokenManager.getRefreshToken();
```

#### `clearRefreshToken(): boolean`
Clear refresh token from both localStorage and memory.

```typescript
tokenManager.clearRefreshToken();
```

#### `hasRefreshToken(): boolean`
Check if refresh token exists in storage.

```typescript
if (tokenManager.hasRefreshToken()) {
  // Can refresh token
}
```

### Token Validation Methods

#### `isTokenExpired(token: string): boolean`
Check if token is expired (includes 60-second buffer).

```typescript
if (tokenManager.isTokenExpired(token)) {
  // Token needs refresh
}
```

#### `getTokenExpiration(token: string): Date | null`
Get token expiration date.

```typescript
const expiresAt = tokenManager.getTokenExpiration(token);
if (expiresAt) {
  console.log(`Token expires at ${expiresAt.toISOString()}`);
}
```

#### `getTimeUntilExpiration(token: string): number | null`
Get seconds until token expiration.

```typescript
const secondsLeft = tokenManager.getTimeUntilExpiration(token);
if (secondsLeft && secondsLeft < 300) {
  // Token expires in less than 5 minutes, refresh it
}
```

### Token Decoding

#### `decodeToken(token: string): Record<string, any> | null`
Decode JWT token payload (without verification).

**WARNING**: This does NOT verify the token signature. Only use for reading token claims, not for security validation.

```typescript
const payload = tokenManager.decodeToken(token);
if (payload) {
  console.log(`User ID: ${payload.sub}`);
  console.log(`Expires: ${new Date(payload.exp * 1000)}`);
}
```

### Memory Management

#### `getMemoryToken(): string | null`
Get token from memory state only.

```typescript
const memoryToken = tokenManager.getMemoryToken();
```

#### `setMemoryToken(token: string | null): void`
Set token in memory state directly.

```typescript
tokenManager.setMemoryToken(storedToken);
```

#### `clearMemory(): void`
Clear memory tokens (but keep localStorage).

```typescript
tokenManager.clearMemory();
// Memory is cleared, localStorage persists
```

### Session Management

#### `restoreFromStorage(): boolean`
Restore tokens from localStorage to memory on app initialization.

```typescript
tokenManager.restoreFromStorage();
// Tokens are now available in memory
```

#### `clearAllTokens(): boolean`
Clear all tokens (both access and refresh).

```typescript
tokenManager.clearAllTokens();
// All tokens are now cleared
```

## Integration Points

### 1. API Client Integration

The API client automatically adds tokens to all requests:

```typescript
// In apiClient.ts request interceptor
const token = tokenManager.getToken();
if (token) {
  config.headers['Authorization'] = `Bearer ${token}`;
}
```

On 401 responses, tokens are automatically cleared:

```typescript
// In apiClient.ts response interceptor
if (status === 401) {
  tokenManager.clearAllTokens();
  window.location.href = '/login';
}
```

### 2. AuthContext Integration

AuthContext uses tokenManager for token storage:

```typescript
// On login
tokenManager.storeToken(newToken);
setToken(newToken);

// On logout
tokenManager.clearAllTokens();
setToken(null);

// On app initialization
tokenManager.restoreFromStorage();
```

### 3. Protected Routes

Protected routes check token existence:

```typescript
if (!tokenManager.hasToken()) {
  // Redirect to login
}
```

## Usage Examples

### Complete Login Flow

```typescript
import { tokenManager } from '@/shared/services/tokenManager';
import { authService } from '@/features/auth/services/authService';

// Login
const response = await authService.login(email, password);

// Token is automatically stored by authService
// But you can also use tokenManager directly:
tokenManager.storeToken(response.token);
```

### Check Token Expiration

```typescript
const token = tokenManager.getToken();

if (token && tokenManager.isTokenExpired(token)) {
  // Refresh token
  const newResponse = await authService.refreshToken();
  tokenManager.storeToken(newResponse.token);
}
```

### Logout

```typescript
// Clear all tokens
tokenManager.clearAllTokens();

// Redirect to login
window.location.href = '/login';
```

### Session Restoration on App Load

```typescript
// In App.tsx useEffect
useEffect(() => {
  // Restore tokens from localStorage to memory
  tokenManager.restoreFromStorage();
  
  // Restore AuthContext
  const token = tokenManager.getToken();
  if (token) {
    // User is authenticated
  }
}, []);
```

### Get Token Info

```typescript
const token = tokenManager.getToken();

if (token) {
  const payload = tokenManager.decodeToken(token);
  const expiresAt = tokenManager.getTokenExpiration(token);
  const secondsLeft = tokenManager.getTimeUntilExpiration(token);
  
  console.log('User ID:', payload?.sub);
  console.log('Expires at:', expiresAt);
  console.log('Seconds left:', secondsLeft);
}
```

## Error Handling

The Token Manager handles errors gracefully:

```typescript
// Storage errors
try {
  tokenManager.storeToken(token);
} catch (error) {
  // Error is logged, method returns false
}

// Invalid tokens
const payload = tokenManager.decodeToken('invalid_token');
// Returns null instead of throwing

// Missing tokens
const token = tokenManager.getToken();
// Returns null if not found
```

## Performance Considerations

### Memory vs Storage Trade-off

- **Memory**: Fast access, cleared on page refresh
- **localStorage**: Persistent, slower access

The Token Manager checks memory first for performance, then falls back to localStorage.

### Token Expiration Buffer

Tokens are considered expired 60 seconds before actual expiration to allow time for refresh:

```typescript
// Token expires in 30 seconds
isTokenExpired(token); // Returns true (within 60s buffer)
```

## Security Considerations

### What's Stored

- **localStorage**: JWT token (encrypted by browser)
- **Memory**: JWT token (cleared on page refresh)

### What's NOT Stored

- Passwords
- Sensitive user data
- Credit card information

### Token Verification

The `decodeToken()` method does NOT verify the token signature. It only decodes the payload. For security validation, rely on the backend to verify tokens.

### XSS Protection

Tokens are stored in localStorage, which is vulnerable to XSS attacks. To mitigate:

1. Use Content Security Policy (CSP) headers
2. Sanitize all user input
3. Use httpOnly cookies for tokens (optional backend change)

## Testing

The Token Manager includes comprehensive tests:

```bash
npm test -- tokenManager.test.ts
```

Test coverage includes:
- Token storage and retrieval
- Token expiration checking
- Token decoding
- Error handling
- Session restoration
- Integration scenarios

## Troubleshooting

### Token Not Persisting

**Problem**: Token is cleared after page refresh

**Solution**: Ensure `tokenManager.restoreFromStorage()` is called on app initialization

```typescript
useEffect(() => {
  tokenManager.restoreFromStorage();
}, []);
```

### Token Not Included in Requests

**Problem**: API requests don't include Authorization header

**Solution**: Ensure API client is using tokenManager

```typescript
// In apiClient.ts
const token = tokenManager.getToken();
if (token) {
  config.headers['Authorization'] = `Bearer ${token}`;
}
```

### Token Expiration Not Detected

**Problem**: Expired tokens are still being used

**Solution**: Check token expiration before making requests

```typescript
const token = tokenManager.getToken();
if (token && tokenManager.isTokenExpired(token)) {
  // Refresh token
}
```

## Migration Guide

### From Direct localStorage Usage

**Before**:
```typescript
const token = localStorage.getItem('auth_token');
localStorage.setItem('auth_token', newToken);
localStorage.removeItem('auth_token');
```

**After**:
```typescript
const token = tokenManager.getToken();
tokenManager.storeToken(newToken);
tokenManager.clearToken();
```

### From AuthService Token Methods

The AuthService already uses tokenManager internally, so no changes needed. But you can now use tokenManager directly:

```typescript
// AuthService (still works)
authService.getToken();

// Or use tokenManager directly
tokenManager.getToken();
```

## Future Enhancements

Potential improvements:

1. **Token Refresh Automation**: Automatically refresh tokens before expiration
2. **httpOnly Cookies**: Move tokens to httpOnly cookies for better security
3. **Token Encryption**: Encrypt tokens in localStorage
4. **Token Rotation**: Implement token rotation strategy
5. **Multi-Tab Sync**: Sync tokens across browser tabs
6. **Offline Support**: Cache tokens for offline use

## References

- [JWT.io](https://jwt.io) - JWT documentation
- [MDN localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
- [OWASP Token Storage](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html#local-storage)

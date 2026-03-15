# Authentication Service

The `authService` is a comprehensive authentication service that handles all authentication-related operations including login, registration, password reset, and token management.

## Overview

The authentication service provides a clean, type-safe interface for managing user authentication in the frontend application. It integrates with the backend API and handles token storage, retrieval, and validation.

## Features

- **User Login**: Authenticate users with email and password
- **User Registration**: Create new user accounts with invitation codes
- **Password Reset**: Support for forgot password and reset password flows
- **Token Management**: Secure storage and retrieval of JWT tokens
- **Session Management**: Automatic session persistence and validation
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Logging**: Detailed logging for debugging and monitoring

## Installation

The service is already integrated into the authentication feature. Simply import it:

```typescript
import { authService } from '@/features/auth/services/authService';
```

## API Reference

### Login

Authenticate a user with email and password.

```typescript
async login(email: string, password: string): Promise<LoginResponse>
```

**Parameters:**
- `email` (string): User's email address
- `password` (string): User's password

**Returns:** Promise resolving to `LoginResponse` containing token and user data

**Example:**
```typescript
try {
  const response = await authService.login('user@example.com', 'password123');
  console.log('Login successful:', response.user);
} catch (error) {
  console.error('Login failed:', error.message);
}
```

**Error Handling:**
- Invalid credentials: "Invalid email or password"
- Network error: "Connection failed"
- Server error: "Server error, please try again later"

---

### Register

Create a new user account.

```typescript
async register(data: RegisterPayload): Promise<LoginResponse>
```

**Parameters:**
- `data` (RegisterPayload): Registration data
  - `email` (string): User's email address
  - `password` (string): User's password (must be 8+ chars with uppercase, lowercase, number)
  - `fullName` (string): User's full name
  - `username` (string): Unique username

**Returns:** Promise resolving to `LoginResponse` containing token and user data

**Example:**
```typescript
try {
  const response = await authService.register({
    email: 'newuser@example.com',
    password: 'SecurePass123',
    fullName: 'John Doe',
    username: 'johndoe'
  });
  console.log('Registration successful:', response.user);
} catch (error) {
  console.error('Registration failed:', error.message);
}
```

**Error Handling:**
- Email already exists: "Email already registered"
- Invalid password: "Password must be at least 8 characters..."
- Validation error: "Please check your input and try again"

---

### Logout

Clear all authentication data and log out the user.

```typescript
logout(): void
```

**Example:**
```typescript
authService.logout();
// User is now logged out, all tokens cleared
```

---

### Forgot Password

Request a password reset email.

```typescript
async forgotPassword(email: string): Promise<void>
```

**Parameters:**
- `email` (string): User's email address

**Example:**
```typescript
try {
  await authService.forgotPassword('user@example.com');
  console.log('Password reset email sent');
} catch (error) {
  console.error('Failed to send reset email:', error.message);
}
```

**Error Handling:**
- Email not found: "Email not found in system"
- Network error: "Connection failed"

---

### Reset Password

Reset password using a reset token from email.

```typescript
async resetPassword(token: string, newPassword: string): Promise<void>
```

**Parameters:**
- `token` (string): Reset token from email link
- `newPassword` (string): New password (must be 8+ chars with uppercase, lowercase, number)

**Example:**
```typescript
try {
  await authService.resetPassword('reset_token_123', 'NewPassword123');
  console.log('Password reset successful');
} catch (error) {
  console.error('Password reset failed:', error.message);
}
```

**Error Handling:**
- Invalid token: "Reset link has expired"
- Weak password: "Password must be at least 8 characters..."

---

### Get Current User

Fetch the current authenticated user's information.

```typescript
async getCurrentUser(): Promise<User>
```

**Returns:** Promise resolving to `User` object

**Example:**
```typescript
try {
  const user = await authService.getCurrentUser();
  console.log('Current user:', user);
} catch (error) {
  console.error('Failed to fetch user:', error.message);
}
```

---

### Refresh Token

Refresh the authentication token to extend the session.

```typescript
async refreshToken(): Promise<LoginResponse>
```

**Returns:** Promise resolving to `LoginResponse` with new token

**Example:**
```typescript
try {
  const response = await authService.refreshToken();
  console.log('Token refreshed successfully');
} catch (error) {
  console.error('Token refresh failed:', error.message);
}
```

**Error Handling:**
- No refresh token: "No refresh token available"
- Invalid token: "Session expired"

---

### Verify Token

Check if the current token is still valid.

```typescript
async verifyToken(): Promise<boolean>
```

**Returns:** Promise resolving to boolean (true if valid, false otherwise)

**Example:**
```typescript
const isValid = await authService.verifyToken();
if (isValid) {
  console.log('Token is valid');
} else {
  console.log('Token is invalid or expired');
}
```

---

## Token Management

### Get Token

Retrieve the stored JWT token.

```typescript
getToken(): string | null
```

**Returns:** JWT token string or null if not stored

**Example:**
```typescript
const token = authService.getToken();
if (token) {
  console.log('Token exists:', token);
}
```

---

### Get User

Retrieve the stored user data.

```typescript
getUser(): User | null
```

**Returns:** User object or null if not stored

**Example:**
```typescript
const user = authService.getUser();
if (user) {
  console.log('User:', user.fullName);
}
```

---

### Is Authenticated

Check if the user is currently authenticated.

```typescript
isAuthenticated(): boolean
```

**Returns:** Boolean indicating authentication status

**Example:**
```typescript
if (authService.isAuthenticated()) {
  console.log('User is authenticated');
} else {
  console.log('User is not authenticated');
}
```

---

## Integration with React

### Using with AuthContext

The service is designed to work seamlessly with the `AuthContext`:

```typescript
import { useAuth } from '@/shared/hooks/useAuth';

function MyComponent() {
  const { user, token, isAuthenticated, login, logout } = useAuth();

  const handleLogin = async () => {
    try {
      await login('user@example.com', 'password123');
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <div>
      {isAuthenticated ? (
        <>
          <p>Welcome, {user?.fullName}</p>
          <button onClick={logout}>Logout</button>
        </>
      ) : (
        <button onClick={handleLogin}>Login</button>
      )}
    </div>
  );
}
```

### Using Directly

You can also use the service directly without the context:

```typescript
import { authService } from '@/features/auth/services/authService';

async function handleLogin(email: string, password: string) {
  try {
    const response = await authService.login(email, password);
    console.log('Logged in as:', response.user.fullName);
    
    // Token is automatically stored
    const token = authService.getToken();
    console.log('Token:', token);
  } catch (error) {
    console.error('Login failed:', error.message);
  }
}
```

---

## Storage

The service stores authentication data in browser localStorage:

- **AUTH_TOKEN**: JWT authentication token
- **REFRESH_TOKEN**: Refresh token for session extension
- **USER_DATA**: Current user information (JSON)

These keys are defined in `LOCAL_STORAGE_KEYS` constant.

---

## Error Handling

The service uses the centralized `errorHandler` for consistent error handling:

```typescript
try {
  await authService.login(email, password);
} catch (error) {
  // Error is already formatted with user-friendly message
  console.error(error.message);
}
```

---

## Logging

The service logs important events for debugging:

- Login attempts and results
- Registration attempts and results
- Token operations
- Error conditions

Logs are written using the `logger` service with appropriate log levels (info, debug, error).

---

## Security Considerations

1. **Token Storage**: Tokens are stored in localStorage. For additional security, consider using httpOnly cookies.
2. **Token Expiration**: Always check token validity before making API calls.
3. **Sensitive Data**: Never log passwords or sensitive user information.
4. **HTTPS**: Always use HTTPS in production to protect tokens in transit.

---

## Testing

The service includes comprehensive unit tests covering:

- Login and registration flows
- Token management
- Error handling
- Session persistence
- Token refresh and verification

Run tests with:
```bash
npm test -- authService.test.ts
```

---

## Examples

### Complete Login Flow

```typescript
import { authService } from '@/features/auth/services/authService';

async function completeLoginFlow(email: string, password: string) {
  try {
    // 1. Login
    const response = await authService.login(email, password);
    console.log('Login successful');

    // 2. Get stored token
    const token = authService.getToken();
    console.log('Token stored:', !!token);

    // 3. Get stored user
    const user = authService.getUser();
    console.log('User:', user?.fullName);

    // 4. Check authentication status
    const isAuth = authService.isAuthenticated();
    console.log('Is authenticated:', isAuth);

    return response;
  } catch (error) {
    console.error('Login flow failed:', error.message);
    throw error;
  }
}
```

### Password Reset Flow

```typescript
async function passwordResetFlow(email: string, resetToken: string, newPassword: string) {
  try {
    // 1. Request password reset
    await authService.forgotPassword(email);
    console.log('Reset email sent');

    // 2. User clicks link in email and gets reset token
    // 3. Reset password
    await authService.resetPassword(resetToken, newPassword);
    console.log('Password reset successful');

    // 4. User can now login with new password
  } catch (error) {
    console.error('Password reset failed:', error.message);
  }
}
```

### Session Refresh

```typescript
async function refreshSession() {
  try {
    // Check if token is still valid
    const isValid = await authService.verifyToken();
    
    if (!isValid) {
      // Refresh token if expired
      const response = await authService.refreshToken();
      console.log('Session refreshed');
      return response;
    }
    
    console.log('Session still valid');
  } catch (error) {
    console.error('Session refresh failed:', error.message);
    // Redirect to login
    authService.logout();
  }
}
```

---

## Troubleshooting

### Token Not Persisting

**Problem**: Token is cleared after page refresh

**Solution**: Check that localStorage is enabled in browser settings

### Login Fails with "Invalid Credentials"

**Problem**: Correct email/password still fails

**Solution**: 
- Verify email and password are correct
- Check if account is active (not suspended)
- Verify backend API is running

### "Session Expired" Error

**Problem**: Getting unauthorized errors despite recent login

**Solution**:
- Token may have expired, try refreshing: `await authService.refreshToken()`
- Or logout and login again: `authService.logout()`

### CORS Errors

**Problem**: Getting CORS errors when calling API

**Solution**:
- Verify backend API has CORS enabled
- Check API base URL in environment configuration
- Ensure requests include proper headers

---

## Related Documentation

- [AuthContext](../../../context/AuthContext.tsx)
- [useAuth Hook](../../../shared/hooks/useAuth.ts)
- [API Client](../../../shared/services/apiClient.ts)
- [Error Handler](../../../shared/services/errorHandler.ts)
- [Logger Service](../../../shared/services/logger.ts)

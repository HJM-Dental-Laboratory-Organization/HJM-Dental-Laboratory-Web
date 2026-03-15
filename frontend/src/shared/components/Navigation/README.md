# Navigation Components

This directory contains navigation-related components for routing and access control.

## Components

### ProtectedRoute

A wrapper component that requires valid authentication to access protected routes.

**Features:**
- Checks if user is authenticated (token exists)
- Shows loading spinner while checking authentication
- Redirects to login if not authenticated
- Renders the requested component if authenticated
- Preserves the location for redirect after login

**Usage:**

```tsx
import { ProtectedRoute } from '@/shared/components';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
```

**Props:**
- `children` (React.ReactNode): Component to render if authenticated

**Behavior:**
1. **Loading State**: Displays a loading spinner while checking authentication
2. **Unauthenticated**: Redirects to `/login` with location state preserved
3. **Authenticated**: Renders the children component

### RoleBasedRoute

A wrapper component that requires specific user role(s) to access protected routes. Extends ProtectedRoute functionality with role-based access control.

**Features:**
- Checks if user is authenticated (token exists)
- Verifies user has required role(s)
- Shows loading spinner while checking authentication
- Redirects to login if not authenticated
- Displays "Access denied" message if user lacks required role
- Renders the requested component if user has required role
- Preserves the location for redirect after login
- Supports single role (string) or multiple roles (string[])

**Usage:**

```tsx
import { RoleBasedRoute } from '@/shared/components';

function App() {
  return (
    <Routes>
      {/* Single role */}
      <Route
        path="/admin"
        element={
          <RoleBasedRoute requiredRoles="admin">
            <AdminPanel />
          </RoleBasedRoute>
        }
      />

      {/* Multiple roles */}
      <Route
        path="/management"
        element={
          <RoleBasedRoute requiredRoles={['admin', 'staff']}>
            <ManagementPanel />
          </RoleBasedRoute>
        }
      />
    </Routes>
  );
}
```

**Props:**
- `children` (React.ReactNode): Component to render if authorized
- `requiredRoles` (string | string[]): Required role(s) for access

**Behavior:**
1. **Loading State**: Displays a loading spinner while checking authentication
2. **Unauthenticated**: Redirects to `/login` with location state preserved
3. **Unauthorized**: Displays "Access denied" message with helpful text
4. **Authorized**: Renders the children component

**Supported Roles:**
- `admin`: Full system access
- `staff`: Staff member access
- `technician`: Technician access

### Breadcrumb

A navigation component that displays the current page path and allows navigation to parent pages.

**Features:**
- Displays breadcrumb trail
- Clickable links to parent pages
- Responsive design
- Customizable styling

**Usage:**

```tsx
import { Breadcrumb } from '@/shared/components';

function Page() {
  const items = [
    { label: 'Home', href: '/' },
    { label: 'Clinics', href: '/clinics' },
    { label: 'Details', href: '/clinics/1' },
  ];

  return <Breadcrumb items={items} />;
}
```

**Props:**
- `items` (BreadcrumbItem[]): Array of breadcrumb items
  - `label` (string): Display text
  - `href` (string): Navigation URL

## Integration with Authentication

The protected route components work seamlessly with the `AuthContext` and `useAuth` hook:

```tsx
import { useAuth } from '@/shared/hooks';

function MyComponent() {
  const { user, isAuthenticated, logout } = useAuth();

  if (!isAuthenticated) {
    return <div>Please log in</div>;
  }

  return (
    <div>
      <p>Welcome, {user?.fullName}</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

## Authentication Flow

### Login Flow

1. User enters email and password on login page
2. Form validates input (email format, password length)
3. User clicks submit
4. API call to POST `/api/auth/login` with credentials
5. Backend validates credentials and returns JWT token
6. Frontend stores token in localStorage and state
7. Redirect to dashboard
8. Dashboard fetches user data and displays

### Protected Route Flow

1. Check if user is authenticated (token exists)
2. If not authenticated, redirect to login page
3. If authenticated, render requested page
4. On each API call, include token in Authorization header
5. If token expires (401 response), redirect to login

### Role-Based Access Control Flow

1. Check user role from auth state
2. Compare against required role for page/feature
3. If role doesn't match, show "Access denied" message
4. Hide menu items for features user doesn't have access to
5. Disable buttons/actions user doesn't have permission for

## Token Management

Tokens are managed by the `tokenManager` service:

```tsx
import { tokenManager } from '@/shared/services';

// Store token
tokenManager.storeToken(token);

// Get token
const token = tokenManager.getToken();

// Clear token
tokenManager.clearAllTokens();

// Restore from storage
tokenManager.restoreFromStorage();
```

## Testing

Each component has comprehensive tests in the `__tests__` directory:

- `ProtectedRoute.test.tsx`: Tests for authentication protection
- `RoleBasedRoute.test.tsx`: Tests for role-based access control
- `Breadcrumb.test.tsx`: Tests for breadcrumb navigation

Run tests with:

```bash
npm test -- Navigation
```

## Best Practices

1. **Always wrap protected pages with ProtectedRoute or RoleBasedRoute**
   ```tsx
   <Route
     path="/dashboard"
     element={
       <ProtectedRoute>
         <Dashboard />
       </ProtectedRoute>
     }
   />
   ```

2. **Use RoleBasedRoute for admin-only features**
   ```tsx
   <Route
     path="/admin"
     element={
       <RoleBasedRoute requiredRoles="admin">
         <AdminPanel />
       </RoleBasedRoute>
     }
   />
   ```

3. **Preserve location for post-login redirect**
   - ProtectedRoute automatically preserves location
   - Use `useLocation()` hook to access it after login

4. **Handle loading state gracefully**
   - Components show loading spinner during auth check
   - Don't render content until loading is complete

5. **Validate permissions on both frontend and backend**
   - Frontend: Use ProtectedRoute and RoleBasedRoute
   - Backend: Validate token and role on each request

## Common Patterns

### Protecting a Feature Module

```tsx
import { RoleBasedRoute } from '@/shared/components';
import ClinicsPage from '@/features/clinics/pages/ClinicsPage';

export function ClinicsRoute() {
  return (
    <Route
      path="/clinics"
      element={
        <RoleBasedRoute requiredRoles={['admin', 'staff']}>
          <ClinicsPage />
        </RoleBasedRoute>
      }
    />
  );
}
```

### Conditional Menu Items

```tsx
import { useAuth } from '@/shared/hooks';

function Sidebar() {
  const { user } = useAuth();

  return (
    <nav>
      <Link to="/">Dashboard</Link>
      {user?.role === 'admin' && (
        <Link to="/admin">Admin Panel</Link>
      )}
      {['admin', 'staff'].includes(user?.role) && (
        <Link to="/clinics">Clinics</Link>
      )}
    </nav>
  );
}
```

### Conditional Button Actions

```tsx
import { useAuth } from '@/shared/hooks';

function ClinicCard({ clinic }) {
  const { user } = useAuth();

  return (
    <div>
      <h3>{clinic.name}</h3>
      {user?.role === 'admin' && (
        <>
          <button onClick={() => editClinic(clinic)}>Edit</button>
          <button onClick={() => deleteClinic(clinic)}>Delete</button>
        </>
      )}
    </div>
  );
}
```

## Troubleshooting

### "useAuth must be used within an AuthProvider"

**Problem**: Using `useAuth` hook outside of `AuthProvider`

**Solution**: Ensure `AuthProvider` wraps your entire app:

```tsx
<AuthProvider>
  <App />
</AuthProvider>
```

### Infinite redirect loop

**Problem**: ProtectedRoute redirects to login, but login is also protected

**Solution**: Don't wrap login page with ProtectedRoute:

```tsx
<Route path="/login" element={<Login />} /> {/* No ProtectedRoute */}
<Route
  path="/"
  element={
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  }
/>
```

### Token not persisting after page refresh

**Problem**: User is logged out after page refresh

**Solution**: Ensure `AuthProvider` restores token from localStorage:

```tsx
// In AuthContext.tsx
useEffect(() => {
  tokenManager.restoreFromStorage();
  const storedToken = tokenManager.getToken();
  // ... restore user data
}, []);
```

## Related Files

- `AuthContext.tsx`: Authentication state management
- `useAuth.ts`: Hook to access authentication state
- `tokenManager.ts`: Token storage and retrieval
- `apiClient.ts`: API client with token injection

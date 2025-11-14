# Dental Laboratory Management System - Frontend Production Readiness Plan

## Executive Summary
This document outlines a comprehensive strategy to transition your dental laboratory management system frontend from mock data to a production-ready state with proper backend integration, state management, error handling, and data flow architecture.

---

## 1. Current State Assessment

### Architecture Overview
- **Frontend Framework**: React 19 with TypeScript
- **State Management**: Context API (Auth, Theme)
- **HTTP Client**: Axios with centralized API service
- **UI Framework**: Material-UI (MUI) + Lucide React icons
- **Routing**: React Router DOM v7
- **Build Tool**: Vite

### Current Data Flow
- Components use local `useState` for data management
- Mock data hardcoded in components (localStorage backup for auth)
- API service exists but only partially integrated
- No global data fetching/caching strategy

### Identified Mock Data Areas
1. **Authentication** → Mock localStorage-based system
2. **Dashboard** → API integrated (good baseline)
3. **In-Cases/Out-Cases** → Mock data in component state
4. **Price List** → Likely mock data
5. **Statement of Account** → Mock data
6. **Pickup Monitoring** → Mock data
7. **External Data** → Mock data

---

## 2. Phase-Based Implementation Plan

### **PHASE 1: Foundation & Architecture (Week 1)**

#### 2.1.1 Enhanced API Service Layer
**Current:** Basic axios setup with some endpoints
**Required:** Production-ready API client with:

```typescript
// frontend/src/services/api.ts improvements:
- Centralized error handling & response transformation
- Request/response interceptors for auth tokens
- Retry logic for failed requests
- Request cancellation
- Loading state tracking
- Rate limiting awareness
```

**Action Items:**
- [ ] Add JWT token management (localStorage or secure storage)
- [ ] Create API error standardization (ApiError, ErrorResponse types)
- [ ] Implement request interceptor for auth headers
- [ ] Implement response interceptor for error handling
- [ ] Add exponential backoff retry logic
- [ ] Create request cancellation mechanism (AbortController)

#### 2.1.2 Global State Management Strategy
**Current:** Context API for Auth + Theme only
**Options Evaluated:**
- Redux Toolkit (overly complex for current needs)
- Zustand (lightweight, good for medium complexity)
- TanStack Query (best for server state)
- Recoil (overkill)

**Recommendation:** Hybrid Approach
- **TanStack Query** (React Query): Server state (data from backend)
- **Context API + useReducer**: Application state (UI state, filters)
- **Zustand** (optional): Cross-component state if Context becomes unwieldy

**Action Items:**
- [ ] Install `@tanstack/react-query` and `@tanstack/react-query-devtools`
- [ ] Create QueryClient with optimal configuration
- [ ] Wrap app with QueryClientProvider
- [ ] Create custom hooks for each resource type (cases, clinics, etc.)
- [ ] Set up stale time, cache time, refetch strategies

#### 2.1.3 Error Handling Architecture
**Required Systems:**
1. **Error Boundaries** - Catch React errors globally
2. **API Error Handling** - Standardized error responses
3. **User Feedback** - Toast/snackbar notifications
4. **Logging** - Error tracking (could integrate Sentry later)
5. **Retry Strategies** - Automatic retries with exponential backoff

**Action Items:**
- [ ] Create ErrorBoundary component
- [ ] Create custom error classes (ApiError, ValidationError, etc.)
- [ ] Implement Toast notification system
- [ ] Set up error logging utilities
- [ ] Create error recovery strategies per endpoint type

#### 2.1.4 Data Type & Schema Validation
**Current:** Basic TypeScript types
**Required:**
- Zod or Yup for runtime schema validation
- Type guards for API responses
- Request/response validation before sending/storing

**Action Items:**
- [ ] Install `zod` (recommended: smaller bundle size)
- [ ] Create validation schemas for all API requests/responses
- [ ] Create type guards for API data
- [ ] Add pre-flight validation before API calls

---

### **PHASE 2: Authentication & Security (Week 1-2)**

#### 2.2.1 Replace Mock Authentication
**Current:** localStorage-based mock system
**Required:** Real JWT-based authentication

**Replacement Strategy:**
```typescript
// Remove from AuthContext.tsx:
- localStorage.getItem("hjm_mock_db")
- initializeMockDb() function
- Mock user/invite database

// Add to AuthContext.tsx:
- JWT token storage (secure)
- Token refresh mechanism
- Role-based access control (RBAC)
- User profile management
```

**Action Items:**
- [ ] Create secure token storage utility
- [ ] Implement token refresh logic
- [ ] Add RBAC hooks (useCanAccess, useRequireRole)
- [ ] Integrate with real backend auth endpoints
- [ ] Add session timeout handling
- [ ] Implement logout with token cleanup

#### 2.2.2 Protected Routes Enhancement
**Current:** ProtectedRoute only checks `isAuthenticated`
**Required:** Role-based route guards

**Action Items:**
- [ ] Enhance ProtectedRoute to check user role
- [ ] Create AdminRoute, UserRoute components
- [ ] Add route-level permission checks
- [ ] Implement redirect logic for unauthorized access

---

### **PHASE 3: Replace Mock Data (Week 2-3)**

#### 3.1 Dashboard Components (High Priority - Most Used)

**DashboardDB (Home)**
```typescript
Current: Mock stats in component
Required: 
  - useQuery for getDashboardStats
  - useQuery for getRecentJobOrders
  - Real-time updates via polling or WebSocket
```

**DashboardIn (In-Cases)**
```typescript
Current: Mock jobOrders array
Required:
  - useQuery for getJobOrders with filters
  - useMutation for createJobOrder
  - useMutation for updateJobOrder
  - File upload handling
  - Pagination/infinite scroll
```

**DashboardOut (Out-Cases)**
```typescript
Similar to DashboardIn - parallel implementation
```

**Implementation Approach:**
```typescript
// Create custom hooks for each entity
frontend/src/hooks/
  ├── useJobOrders.ts          // Get, filter, paginate
  ├── useCreateJobOrder.ts     // Create with validation
  ├── useUpdateJobOrder.ts     // Update specific job
  ├── useClinicAccounts.ts     // For statement, dropdown
  ├── useDashboardStats.ts     // Dashboard metrics
  └── ...etc for each resource
```

#### 3.2 Data Management Components (Medium Priority)

- Clinic Management (CRUD)
- Client/Patient Management (CRUD)
- Notification Management (Read, Delete)
- User Management (admin only)

#### 3.3 Reporting/Display Components (Lower Priority)

- Price List (GET only, possibly paginated)
- Statement of Account (GET with filters)
- Pickup Monitoring (GET with status filters)
- Due Date Monitoring (GET with sorting)

---

### **PHASE 4: API Endpoint Verification & Sync (Week 3-4)**

#### 4.1 Endpoint Audit
Create a spreadsheet of all required endpoints:

```
Component           | Required Endpoints
==========================================
Dashboard          | GET /stats/dashboard
                   | GET /joborders/recent
In-Cases          | GET /joborders
                   | POST /joborders
                   | PUT /joborders/:id
                   | DELETE /joborders/:id
                   | POST /joborders/:id/upload (file)
Out-Cases         | Same as In-Cases
Clinics           | GET /clinics
                   | POST /clinics
                   | PUT /clinics/:id
                   | DELETE /clinics/:id
Clients           | GET /clients
                   | POST /clients
                   | PUT /clients/:id
                   | DELETE /clients/:id
Statement         | GET /accounts/:clinicId/statement
                   | GET /accounts/:clinicId/transactions
Global Search     | GET /search?q=query
Auth              | POST /auth/login
                   | POST /auth/register
                   | POST /auth/refresh
                   | POST /auth/logout
Settings          | GET /users/me
                   | PUT /users/me
Notifications     | GET /notifications
                   | PUT /notifications/:id/read
                   | DELETE /notifications/:id
```

#### 4.2 Backend Alignment
For each endpoint:
- [ ] Verify response schema matches frontend types
- [ ] Confirm HTTP methods (GET, POST, PUT, DELETE)
- [ ] Check authentication requirements (JWT headers)
- [ ] Validate error response formats
- [ ] Confirm pagination approach (limit/offset vs cursor)
- [ ] Verify filtering/sorting parameters

---

### **PHASE 5: Testing & Quality Assurance (Week 4)**

#### 5.1 Error Scenario Testing
- [ ] Network timeout handling
- [ ] Invalid token/unauthorized responses (401, 403)
- [ ] Not found responses (404)
- [ ] Server errors (500, 502, 503)
- [ ] Validation errors (422)
- [ ] Offline mode handling
- [ ] Concurrent request handling

#### 5.2 Data Flow Testing
- [ ] Create → Read → Update → Delete workflows
- [ ] Multi-step processes (e.g., create case with files)
- [ ] Real-time data consistency
- [ ] Cache invalidation on mutations
- [ ] Optimistic updates (if applicable)

#### 5.3 Performance Testing
- [ ] Large dataset pagination
- [ ] Memory leaks in components
- [ ] Query optimization (avoiding N+1)
- [ ] Debounced searches (already in GlobalSearch)
- [ ] Request/response timing

---

## 3. Detailed Implementation Guide

### 3.1 API Service Enhancement

**File: `frontend/src/services/api.ts`**

```typescript
import axios, { AxiosError, AxiosInstance } from 'axios';

// Create custom error classes
export class ApiError extends Error {
  constructor(
    public code: string,
    public statusCode: number,
    public response?: unknown
  ) {
    super(`API Error: ${code}`);
  }
}

// Create API client with interceptors
const createApiClient = (): AxiosInstance => {
  const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
    timeout: 10000,
  });

  // Request interceptor - add auth token
  api.interceptors.request.use((config) => {
    const token = getStoredToken(); // Implement secure token retrieval
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  // Response interceptor - handle errors
  api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      // Handle 401 - refresh token or logout
      if (error.response?.status === 401) {
        // Attempt token refresh
        // If fails, logout user
      }
      
      // Transform error to ApiError
      throw new ApiError(
        error.response?.status?.toString() || 'UNKNOWN',
        error.response?.status || 0,
        error.response?.data
      );
    }
  );

  return api;
};

export const api = createApiClient();

// Export all endpoints as needed
```

### 3.2 Custom React Query Hooks

**File: `frontend/src/hooks/useJobOrders.ts`**

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getJobOrders, createJobOrder, updateJobOrder } from '../services/api';

export const useJobOrders = (filters?: JobOrderFilters) => {
  return useQuery({
    queryKey: ['jobOrders', filters],
    queryFn: () => getJobOrders(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000,   // 10 minutes cache
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};

export const useCreateJobOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: createJobOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobOrders'] });
    },
    onError: (error) => {
      // Error handling via ErrorBoundary or toast
      console.error('Failed to create job order:', error);
    },
  });
};

// Similar for update, delete operations
```

### 3.3 Error Boundary Component

**File: `frontend/src/components/ErrorBoundary.tsx`**

```typescript
interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: (error: Error) => React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log to error tracking service (e.g., Sentry)
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback?.(this.state.error!) || (
          <ErrorFallback error={this.state.error!} />
        )
      );
    }

    return this.props.children;
  }
}
```

---

## 4. Component Migration Checklist

### Phase-by-Phase Migration Order

#### Week 1:
- [ ] Dashboard (DashboardDB) - Primary data source
- [ ] Layout & GlobalSearch - Critical feature

#### Week 2:
- [ ] DashboardIn (In-Cases)
- [ ] DashboardOut (Out-Cases)
- [ ] Clinic/Client Management

#### Week 3:
- [ ] StatementOfAccount
- [ ] DashboardDue
- [ ] PickupMonitoring
- [ ] DashboardPrices

#### Week 4:
- [ ] ExternalData
- [ ] Settings (user profile)
- [ ] Testing & refinement

---

## 5. Data Flow Architecture

### Before (Current Mock)
```
Component State
    ↓
localStorage (sometimes)
```

### After (Production)
```
Backend API
    ↓
API Service (axios)
    ↓
React Query (Server State)
    ↓
Context API (App State)
    ↓
Components
    ↓
User Interface
```

### Request/Response Flow
```
Component Interaction
    ↓
Custom Hook (useJobOrders, etc.)
    ↓
React Query Cache Check
    ↓
API Request (if needed)
    ↓
Axios Interceptors (add auth, handle errors)
    ↓
Backend Processing
    ↓
Response Transformation
    ↓
Query Cache Update
    ↓
Component Re-render
```

---

## 6. Error Handling Strategy

### Error Types to Handle

1. **Network Errors**
   - Timeout → Show retry button
   - Offline → Show offline indicator
   - CORS → Log to server, show generic error

2. **Authentication Errors**
   - 401 → Attempt token refresh or logout
   - 403 → Show "access denied" message
   - Invalid token → Logout and redirect

3. **Validation Errors**
   - 422 → Show field-level error messages
   - Client-side validation → Prevent submission

4. **Server Errors**
   - 5xx → Show generic error, retry option
   - Rate limiting (429) → Exponential backoff

5. **Data Errors**
   - Invalid response format → Fallback to default
   - Missing required fields → Log and show error

### Error Display Hierarchy
1. **Toast notifications** - Non-blocking errors (API failures, etc.)
2. **Form field errors** - Validation errors below inputs
3. **Error Boundaries** - Critical app errors
4. **Modal dialogs** - Important user confirmations needed
5. **Snackbars** - Success/info messages

---

## 7. Performance Optimization Strategy

### Query Optimization
```typescript
// Stale time: How long data is considered fresh
// GC time (cache time): How long to keep unused data
// Retry: How many times to retry failed requests

useQuery({
  queryKey: ['jobOrders'],
  queryFn: fetchJobOrders,
  staleTime: 5 * 60 * 1000,      // 5 min
  gcTime: 10 * 60 * 1000,        // 10 min
  retry: 2,
  retryDelay: exponentialBackoff,
})
```

### Request Debouncing
- Search/filter inputs: 300-500ms debounce (already in GlobalSearch)
- Auto-save: 1-2 second debounce
- Auto-complete: 300ms debounce

### Pagination Strategy
- Default page size: 20-50 items
- Infinite scroll for lists (jobOrders, clinics)
- Traditional pagination for tables
- Cursor-based if dataset is large (>100k records)

### Caching Strategy
```typescript
// Cache key patterns
['jobOrders']                    // All job orders
['jobOrders', { status: 'new' }] // Filtered job orders
['jobOrder', jobOrderId]         // Specific job order
['clinics']                      // All clinics
```

---

## 8. Security Considerations

### Authentication & Authorization
- [ ] Store JWT in secure location (httpOnly cookies preferred, or secure localStorage)
- [ ] Implement token refresh before expiration
- [ ] Clear auth state on logout
- [ ] Add CSRF protection headers (backend responsibility)
- [ ] Validate JWT claims in frontend (optional, backend is source of truth)

### Data Validation
- [ ] Validate all user inputs before sending to API
- [ ] Validate API responses against schemas
- [ ] Sanitize data before rendering (prevent XSS)
- [ ] Use TypeScript strict mode

### Sensitive Data
- [ ] Don't log passwords, tokens, PII
- [ ] Don't store sensitive data in localStorage
- [ ] Use environment variables for API URLs
- [ ] Implement request/response logging carefully (exclude headers)

---

## 9. Environment Configuration

### Environment Variables
```env
# .env.development
VITE_API_URL=http://localhost:3000

# .env.production
VITE_API_URL=https://api.hjmdental.com

# .env.staging
VITE_API_URL=https://staging-api.hjmdental.com
```

### Build Configuration
- Development: Full source maps, verbose logging
- Staging: Minified, source maps, analytics
- Production: Minified, no source maps, error tracking (Sentry)

---

## 10. Deployment Checklist

### Pre-Production
- [ ] All mock data replaced with API calls
- [ ] Error handling in place for all endpoints
- [ ] Tested with real backend data
- [ ] Performance tested with large datasets
- [ ] Security review completed
- [ ] Console errors cleared
- [ ] Unused imports removed
- [ ] TypeScript strict mode enabled

### Production Deployment
- [ ] Environment variables configured correctly
- [ ] API URL points to production backend
- [ ] Error tracking service (Sentry) configured
- [ ] Analytics configured (if needed)
- [ ] SSL certificate valid
- [ ] CORS headers configured correctly
- [ ] Rate limiting configured on backend
- [ ] Database backups in place

---

## 11. Dependencies to Install

### Required
```bash
npm install @tanstack/react-query zod
npm install -D @tanstack/react-query-devtools
```

### Optional (Recommended)
```bash
npm install sentry-react                    # Error tracking
npm install zustand                         # If Context becomes unwieldy
npm install react-hot-toast                 # Better toasts
npm install date-fns                        # Date manipulation
```

### Development
```bash
npm install -D vitest @testing-library/react  # Testing
npm install -D msw                           # API mocking for tests
```

---

## 12. Timeline & Milestones

| Week | Phase | Key Deliverables |
|------|-------|------------------|
| 1 | Foundation | API service, React Query setup, ErrorBoundary |
| 2 | Auth & Core | Real JWT auth, Dashboard working, GlobalSearch |
| 3 | Data Migration | In/Out Cases, Clinics, Statements functional |
| 4 | Polish | Full testing, error scenarios, performance tuning |

### Success Metrics
- ✅ 0 console errors in production build
- ✅ All major features use React Query (not useState for server data)
- ✅ 95%+ successful API calls (with retries)
- ✅ <100ms average API response time (excluding network)
- ✅ 100% coverage of happy path + error scenarios
- ✅ Full auth flow working with real backend

---

## 13. Risk Mitigation

### High Risk Areas
1. **Authentication Migration**
   - Risk: Breaking existing sessions
   - Mitigation: Plan cutover carefully, test extensively, support old/new auth temporarily

2. **Data Consistency**
   - Risk: Stale data in UI vs backend
   - Mitigation: Clear cache invalidation strategy, timestamps on data

3. **Performance Degradation**
   - Risk: API slower than mock data
   - Mitigation: Pagination, caching, optimistic updates

4. **Breaking Changes**
   - Risk: Backend API changes break frontend
   - Mitigation: API versioning, contract testing, feature flags

### Rollback Plan
- [ ] Keep mock data code in branches (don't delete, just don't use)
- [ ] Use feature flags to switch between API and mock
- [ ] Monitor error rates after deployment
- [ ] Plan for quick rollback (revert to last stable commit)

---

## 14. Future Enhancements

### Post-Production (Nice to Have)
- [ ] Real-time updates via WebSocket
- [ ] Offline-first with service workers
- [ ] Optimistic UI updates
- [ ] Advanced search filters (saved searches)
- [ ] Data export functionality (CSV, PDF)
- [ ] Mobile-responsive design improvements
- [ ] Automated testing suite
- [ ] E2E tests with Cypress/Playwright
- [ ] Performance monitoring
- [ ] Analytics dashboard

---

## Conclusion

This plan provides a structured approach to transitioning your dental laboratory management system from a mock-data prototype to a production-ready application. By following this phase-based approach, you'll maintain stability while systematically integrating real backend data.

**Next Steps:**
1. Review this plan with your team
2. Identify any gaps or disagreements
3. Proceed with Phase 1 (Foundation)
4. Set up weekly checkpoints to track progress


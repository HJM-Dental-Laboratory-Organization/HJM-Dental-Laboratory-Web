# Shared Types and Interfaces

This directory contains all TypeScript interfaces and types used across the HJM Dental Laboratory Management System frontend application.

## Overview

The types are organized into logical groups representing the core data models of the application:

- **User Types**: User account and authentication-related types
- **Clinic Types**: Dental clinic management types
- **Client Types**: Client/lab management types
- **Job Order Types**: Job order and task management types
- **Payment Types**: Payment and financial transaction types
- **Dashboard Types**: Dashboard statistics and analytics types
- **Invitation Types**: User invitation and onboarding types
- **Authentication Types**: Login, registration, and password reset types
- **API Response Types**: Generic API response wrappers
- **Form State Types**: Form validation and state management types
- **Notification Types**: User notification types
- **Filter and Sort Types**: Data filtering and sorting types

## Usage

### Importing Types

Import types directly from the shared types module:

```typescript
import {
  User,
  Clinic,
  Client,
  JobOrder,
  Payment,
  DashboardStats,
  Invitation,
  LoginCredentials,
  ApiResponse,
  PaginatedResponse,
} from '@/shared/types';
```

Or import from the shared module:

```typescript
import { User, Clinic, Client } from '@/shared';
```

## Type Definitions

### User Type

Represents a system user with authentication and role information.

```typescript
interface User {
  userID: number;
  username: string;
  email: string;
  fullName: string;
  role: UserRole;
  status: UserStatus;
  profileImage?: string;
  phone?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

**Related Types:**
- `CreateUserPayload`: For creating new users
- `UpdateUserPayload`: For updating user information

### Clinic Type

Represents a dental clinic.

```typescript
interface Clinic {
  clinicID: number;
  clinicName: string;
  contactInfo?: string;
  address?: string;
  phone?: string;
  email?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

**Related Types:**
- `CreateClinicPayload`: For creating new clinics
- `UpdateClinicPayload`: For updating clinic information

### Client Type

Represents a client (dental lab) associated with a clinic.

```typescript
interface Client {
  clientID: number;
  clinicID: number;
  clientName: string;
  contactInfo?: string;
  address?: string;
  phone?: string;
  email?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

**Related Types:**
- `CreateClientPayload`: For creating new clients
- `UpdateClientPayload`: For updating client information

### JobOrder Type

Represents a job order for a client.

```typescript
interface JobOrder {
  jobOrderID: number;
  clientID: number;
  caseID?: number;
  technicianID?: number;
  patientName: string;
  dateAdded: Date;
  timeAdded?: string;
  jobOrderStatus: JobOrderStatus;
  jobOrderDescription?: string;
  jobOrderQuantity?: number;
  dueDate?: Date;
  completionDate?: Date;
  note?: string;
  remarks?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

**Related Types:**
- `CreateJobOrderPayload`: For creating new job orders
- `UpdateJobOrderPayload`: For updating job order information
- `UpdateJobOrderStatusPayload`: For updating job order status

### Payment Type

Represents a payment for a job order.

```typescript
interface Payment {
  paymentID: number;
  jobOrderID: number;
  amount: number;
  status: PaymentStatus;
  paymentDate?: Date;
  paymentMethod?: string;
  transactionID?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

**Related Types:**
- `CreatePaymentPayload`: For creating new payments
- `UpdatePaymentPayload`: For updating payment information
- `UpdatePaymentStatusPayload`: For updating payment status

### DashboardStats Type

Represents dashboard statistics and analytics.

```typescript
interface DashboardStats {
  totalJobOrders: number;
  jobOrdersByStatus: JobOrderStatusCount[];
  completionRate: number;
  dateRange: DateRange;
  totalRevenue?: number;
  pendingPayments?: number;
  activeUsers?: number;
}
```

**Related Types:**
- `JobOrderStatusCount`: Count of job orders by status
- `DateRange`: Date range for statistics

### Invitation Type

Represents a user invitation.

```typescript
interface Invitation {
  invitationID: number;
  email: string;
  invitationCode: string;
  status: InvitationStatus;
  role: UserRole;
  invitedByUserID?: number;
  expiresAt?: Date;
  acceptedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

**Related Types:**
- `CreateInvitationPayload`: For creating new invitations
- `AcceptInvitationPayload`: For accepting invitations

### Authentication Types

Types for authentication flows:

```typescript
interface LoginCredentials {
  email: string;
  password: string;
}

interface LoginResponse {
  token: string;
  refreshToken?: string;
  user: User;
  expiresIn?: number;
}

interface RegisterPayload {
  email: string;
  password: string;
  fullName: string;
  username: string;
}

interface ForgotPasswordPayload {
  email: string;
}

interface ResetPasswordPayload {
  token: string;
  newPassword: string;
  confirmPassword: string;
}
```

### API Response Types

Generic wrappers for API responses:

```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  statusCode?: number;
}

interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

interface ApiError {
  statusCode: number;
  message: string;
  errors?: Record<string, string[]>;
  timestamp?: string;
  path?: string;
}
```

### Form State Type

For managing form validation state:

```typescript
interface FormState {
  isSubmitting: boolean;
  isValid: boolean;
  errors: FormFieldError[];
  touched: Record<string, boolean>;
}

interface FormFieldError {
  field: string;
  message: string;
}
```

### Notification Type

For user notifications:

```typescript
interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}
```

### Filter and Sort Types

For data filtering and sorting:

```typescript
interface SortOptions {
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

interface PaginationOptions {
  page: number;
  limit: number;
}

interface ListQueryOptions extends PaginationOptions, SortOptions {
  search?: string;
  filters?: Record<string, any>;
}
```

## Constants Integration

The types integrate with constants defined in `src/shared/utils/constants.ts`:

- `UserRole`: User roles (admin, staff, technician)
- `UserStatus`: User statuses (active, inactive, suspended)
- `JobOrderStatus`: Job order statuses (new, in-progress, completed, etc.)
- `PaymentStatus`: Payment statuses (pending, completed, failed, refunded)
- `InvitationStatus`: Invitation statuses (pending, accepted, expired)

## Best Practices

### 1. Use Specific Types

Always use the most specific type available:

```typescript
// Good
const user: User = fetchUser();
const response: ApiResponse<User> = await apiClient.get('/users/me');

// Avoid
const user: any = fetchUser();
const response: any = await apiClient.get('/users/me');
```

### 2. Use Payload Types for API Requests

Use payload types when sending data to the API:

```typescript
// Good
const payload: CreateUserPayload = {
  username: 'johndoe',
  email: 'john@example.com',
  fullName: 'John Doe',
  role: USER_ROLES.STAFF,
};
await apiClient.post('/users', payload);

// Avoid
await apiClient.post('/users', {
  username: 'johndoe',
  email: 'john@example.com',
  fullName: 'John Doe',
  role: 'staff',
});
```

### 3. Handle Optional Fields

Remember that many fields are optional (marked with `?`):

```typescript
// Good - check for optional fields
if (user.profileImage) {
  displayProfileImage(user.profileImage);
}

// Avoid - assuming optional fields exist
displayProfileImage(user.profileImage); // May be undefined
```

### 4. Use Generic API Response Types

Use generic types for type-safe API responses:

```typescript
// Good
const response: ApiResponse<User> = await apiClient.get('/users/me');
if (response.success && response.data) {
  console.log(response.data.fullName);
}

// Avoid
const response = await apiClient.get('/users/me');
console.log(response.data.fullName); // No type safety
```

### 5. Extend Types When Needed

Create new types by extending existing ones:

```typescript
// Good - extend existing type
interface UserWithStats extends User {
  totalJobOrders: number;
  completedJobOrders: number;
}

// Avoid - duplicate properties
interface UserWithStats {
  userID: number;
  username: string;
  email: string;
  // ... all other User properties
  totalJobOrders: number;
  completedJobOrders: number;
}
```

## Testing

All types are tested in `index.test.ts`. Run tests with:

```bash
npm run test:run -- src/shared/types/index.test.ts
```

## Adding New Types

When adding new types:

1. Add the interface definition in `index.ts`
2. Add JSDoc comments explaining the type and its properties
3. Add corresponding payload types (Create/Update) if applicable
4. Add tests in `index.test.ts`
5. Update this README with documentation

## Related Files

- `src/shared/utils/constants.ts`: Constants and enums used by types
- `src/shared/services/apiClient.ts`: API client using these types
- `src/shared/utils/validators.ts`: Validation functions for types
- `src/shared/utils/formatters.ts`: Formatting functions for types

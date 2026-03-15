/**
 * Shared Types and Interfaces
 * Central location for all TypeScript interfaces and types used across the application
 */

import { UserRole, UserStatus, JobOrderStatus, PaymentStatus, InvitationStatus } from '../utils/constants';

// ============================================================================
// USER TYPE
// ============================================================================

/**
 * User interface representing a system user
 * @interface User
 * @property {number} userID - Unique identifier for the user
 * @property {string} username - Unique username for login
 * @property {string} email - User's email address
 * @property {string} fullName - User's full name
 * @property {UserRole} role - User's role (admin, staff, technician)
 * @property {UserStatus} status - User's account status (active, inactive, suspended)
 * @property {string} [profileImage] - Optional URL to user's profile image
 * @property {string} [phone] - Optional phone number
 * @property {Date} createdAt - Timestamp when user was created
 * @property {Date} updatedAt - Timestamp when user was last updated
 */
export interface User {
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

/**
 * User creation/update payload
 * @interface CreateUserPayload
 */
export interface CreateUserPayload {
  username: string;
  email: string;
  fullName: string;
  password?: string;
  role: UserRole;
  status?: UserStatus;
  phone?: string;
}

/**
 * User update payload
 * @interface UpdateUserPayload
 */
export interface UpdateUserPayload {
  email?: string;
  fullName?: string;
  role?: UserRole;
  status?: UserStatus;
  phone?: string;
  profileImage?: string;
}

// ============================================================================
// CLINIC TYPE
// ============================================================================

/**
 * Clinic interface representing a dental clinic
 * @interface Clinic
 * @property {number} clinicID - Unique identifier for the clinic
 * @property {string} clinicName - Name of the clinic
 * @property {string} [contactInfo] - Contact information (phone, email, address)
 * @property {string} [address] - Physical address of the clinic
 * @property {string} [phone] - Phone number of the clinic
 * @property {string} [email] - Email address of the clinic
 * @property {Date} createdAt - Timestamp when clinic was created
 * @property {Date} updatedAt - Timestamp when clinic was last updated
 */
export interface Clinic {
  clinicID: number;
  clinicName: string;
  contactInfo?: string;
  address?: string;
  phone?: string;
  email?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Clinic creation/update payload
 * @interface CreateClinicPayload
 */
export interface CreateClinicPayload {
  clinicName: string;
  contactInfo?: string;
  address?: string;
  phone?: string;
  email?: string;
}

/**
 * Clinic update payload
 * @interface UpdateClinicPayload
 */
export interface UpdateClinicPayload {
  clinicName?: string;
  contactInfo?: string;
  address?: string;
  phone?: string;
  email?: string;
}

// ============================================================================
// CLIENT TYPE
// ============================================================================

/**
 * Client interface representing a clinic's client
 * @interface Client
 * @property {number} clientID - Unique identifier for the client
 * @property {number} clinicID - ID of the clinic this client belongs to
 * @property {string} clientName - Name of the client
 * @property {string} [contactInfo] - Contact information (phone, email, address)
 * @property {string} [address] - Physical address of the client
 * @property {string} [phone] - Phone number of the client
 * @property {string} [email] - Email address of the client
 * @property {Date} createdAt - Timestamp when client was created
 * @property {Date} updatedAt - Timestamp when client was last updated
 */
export interface Client {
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

/**
 * Client creation/update payload
 * @interface CreateClientPayload
 */
export interface CreateClientPayload {
  clinicID: number;
  clientName: string;
  contactInfo?: string;
  address?: string;
  phone?: string;
  email?: string;
}

/**
 * Client update payload
 * @interface UpdateClientPayload
 */
export interface UpdateClientPayload {
  clientName?: string;
  contactInfo?: string;
  address?: string;
  phone?: string;
  email?: string;
}

// ============================================================================
// JOB ORDER TYPE
// ============================================================================

/**
 * JobOrder interface representing a job order for a client
 * @interface JobOrder
 * @property {number} jobOrderID - Unique identifier for the job order
 * @property {number} clientID - ID of the client
 * @property {number} [caseID] - Optional case ID reference
 * @property {number} [technicianID] - Optional ID of assigned technician
 * @property {string} patientName - Name of the patient
 * @property {Date} dateAdded - Date when job order was added
 * @property {string} [timeAdded] - Time when job order was added
 * @property {JobOrderStatus} jobOrderStatus - Current status of the job order
 * @property {string} [jobOrderDescription] - Description of the job order
 * @property {number} [jobOrderQuantity] - Quantity of items in the job order
 * @property {Date} [dueDate] - Due date for completion
 * @property {Date} [completionDate] - Date when job order was completed
 * @property {string} [note] - Additional notes
 * @property {string} [remarks] - Remarks about the job order
 * @property {Date} createdAt - Timestamp when job order was created
 * @property {Date} updatedAt - Timestamp when job order was last updated
 */
export interface JobOrder {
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

/**
 * JobOrder creation/update payload
 * @interface CreateJobOrderPayload
 */
export interface CreateJobOrderPayload {
  clientID: number;
  caseID?: number;
  technicianID?: number;
  patientName: string;
  dateAdded: Date;
  timeAdded?: string;
  jobOrderStatus?: JobOrderStatus;
  jobOrderDescription?: string;
  jobOrderQuantity?: number;
  dueDate?: Date;
  note?: string;
  remarks?: string;
}

/**
 * JobOrder update payload
 * @interface UpdateJobOrderPayload
 */
export interface UpdateJobOrderPayload {
  clientID?: number;
  caseID?: number;
  technicianID?: number;
  patientName?: string;
  jobOrderStatus?: JobOrderStatus;
  jobOrderDescription?: string;
  jobOrderQuantity?: number;
  dueDate?: Date;
  completionDate?: Date;
  note?: string;
  remarks?: string;
}

/**
 * JobOrder status update payload
 * @interface UpdateJobOrderStatusPayload
 */
export interface UpdateJobOrderStatusPayload {
  jobOrderStatus: JobOrderStatus;
  completionDate?: Date;
  remarks?: string;
}

// ============================================================================
// PAYMENT TYPE
// ============================================================================

/**
 * Payment interface representing a payment for a job order
 * @interface Payment
 * @property {number} paymentID - Unique identifier for the payment
 * @property {number} jobOrderID - ID of the associated job order
 * @property {number} amount - Payment amount
 * @property {PaymentStatus} status - Payment status (pending, completed, failed, refunded)
 * @property {Date} [paymentDate] - Date when payment was made
 * @property {string} [paymentMethod] - Payment method (cash, card, check, etc.)
 * @property {string} [transactionID] - Transaction ID from payment processor
 * @property {string} [notes] - Additional notes about the payment
 * @property {Date} createdAt - Timestamp when payment was created
 * @property {Date} updatedAt - Timestamp when payment was last updated
 */
export interface Payment {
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

/**
 * Payment creation/update payload
 * @interface CreatePaymentPayload
 */
export interface CreatePaymentPayload {
  jobOrderID: number;
  amount: number;
  status?: PaymentStatus;
  paymentDate?: Date;
  paymentMethod?: string;
  transactionID?: string;
  notes?: string;
}

/**
 * Payment update payload
 * @interface UpdatePaymentPayload
 */
export interface UpdatePaymentPayload {
  amount?: number;
  status?: PaymentStatus;
  paymentDate?: Date;
  paymentMethod?: string;
  transactionID?: string;
  notes?: string;
}

/**
 * Payment status update payload
 * @interface UpdatePaymentStatusPayload
 */
export interface UpdatePaymentStatusPayload {
  status: PaymentStatus;
  paymentDate?: Date;
  transactionID?: string;
}

// ============================================================================
// DASHBOARD STATS TYPE
// ============================================================================

/**
 * Dashboard statistics interface
 * @interface DashboardStats
 * @property {number} totalJobOrders - Total number of job orders
 * @property {JobOrderStatusCount[]} jobOrdersByStatus - Job orders grouped by status
 * @property {number} completionRate - Percentage of completed job orders
 * @property {DateRange} dateRange - Date range for the statistics
 * @property {number} [totalRevenue] - Optional total revenue from payments
 * @property {number} [pendingPayments] - Optional count of pending payments
 * @property {number} [activeUsers] - Optional count of active users
 */
export interface DashboardStats {
  totalJobOrders: number;
  jobOrdersByStatus: JobOrderStatusCount[];
  completionRate: number;
  dateRange: DateRange;
  totalRevenue?: number;
  pendingPayments?: number;
  activeUsers?: number;
}

/**
 * Job order status count interface
 * @interface JobOrderStatusCount
 * @property {JobOrderStatus} status - Job order status
 * @property {number} count - Count of job orders with this status
 */
export interface JobOrderStatusCount {
  status: JobOrderStatus;
  count: number;
}

/**
 * Date range interface
 * @interface DateRange
 * @property {Date} startDate - Start date of the range
 * @property {Date} endDate - End date of the range
 */
export interface DateRange {
  startDate: Date;
  endDate: Date;
}

// ============================================================================
// INVITATION TYPE
// ============================================================================

/**
 * Invitation interface representing a user invitation
 * @interface Invitation
 * @property {number} invitationID - Unique identifier for the invitation
 * @property {string} email - Email address the invitation was sent to
 * @property {string} invitationCode - Unique code for accepting the invitation
 * @property {InvitationStatus} status - Invitation status (pending, accepted, expired)
 * @property {UserRole} role - Role to be assigned when invitation is accepted
 * @property {number} [invitedByUserID] - ID of the user who sent the invitation
 * @property {Date} [expiresAt] - Date when invitation expires
 * @property {Date} [acceptedAt] - Date when invitation was accepted
 * @property {Date} createdAt - Timestamp when invitation was created
 * @property {Date} updatedAt - Timestamp when invitation was last updated
 */
export interface Invitation {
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

/**
 * Invitation creation payload
 * @interface CreateInvitationPayload
 */
export interface CreateInvitationPayload {
  email: string;
  role: UserRole;
  expiresAt?: Date;
}

/**
 * Invitation acceptance payload
 * @interface AcceptInvitationPayload
 */
export interface AcceptInvitationPayload {
  invitationCode: string;
  username: string;
  password: string;
  fullName: string;
}

// ============================================================================
// AUTHENTICATION TYPES
// ============================================================================

/**
 * Login credentials interface
 * @interface LoginCredentials
 */
export interface LoginCredentials {
  email: string;
  password: string;
}

/**
 * Login response interface
 * @interface LoginResponse
 */
export interface LoginResponse {
  token: string;
  refreshToken?: string;
  user: User;
  expiresIn?: number;
}

/**
 * Registration payload interface
 * @interface RegisterPayload
 */
export interface RegisterPayload {
  email: string;
  password: string;
  fullName: string;
  username: string;
}

/**
 * Password reset request payload
 * @interface ForgotPasswordPayload
 */
export interface ForgotPasswordPayload {
  email: string;
}

/**
 * Password reset payload
 * @interface ResetPasswordPayload
 */
export interface ResetPasswordPayload {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

// ============================================================================
// API RESPONSE TYPES
// ============================================================================

/**
 * Generic API response wrapper
 * @interface ApiResponse
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  statusCode?: number;
}

/**
 * Paginated API response
 * @interface PaginatedResponse
 */
export interface PaginatedResponse<T> {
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

/**
 * API error response
 * @interface ApiError
 */
export interface ApiError {
  statusCode: number;
  message: string;
  errors?: Record<string, string[]>;
  timestamp?: string;
  path?: string;
}

// ============================================================================
// FORM STATE TYPES
// ============================================================================

/**
 * Form field error interface
 * @interface FormFieldError
 */
export interface FormFieldError {
  field: string;
  message: string;
}

/**
 * Form state interface
 * @interface FormState
 */
export interface FormState {
  isSubmitting: boolean;
  isValid: boolean;
  errors: FormFieldError[];
  touched: Record<string, boolean>;
}

// ============================================================================
// NOTIFICATION TYPES
// ============================================================================

/**
 * Notification interface
 * @interface Notification
 */
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

// ============================================================================
// FILTER AND SORT TYPES
// ============================================================================

/**
 * Sort options interface
 * @interface SortOptions
 */
export interface SortOptions {
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

/**
 * Pagination options interface
 * @interface PaginationOptions
 */
export interface PaginationOptions {
  page: number;
  limit: number;
}

/**
 * List query options interface
 * @interface ListQueryOptions
 */
export interface ListQueryOptions extends PaginationOptions, SortOptions {
  search?: string;
  filters?: Record<string, any>;
}

// ============================================================================
// All types are exported above via export interface and export type declarations
// ============================================================================

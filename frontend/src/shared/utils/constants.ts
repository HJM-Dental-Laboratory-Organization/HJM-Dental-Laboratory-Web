/**
 * Application Constants
 * Centralized constants for API endpoints, roles, statuses, and other configuration values
 */

// ============================================================================
// API ENDPOINTS
// ============================================================================

export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH_TOKEN: '/auth/refresh-token',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    VERIFY_TOKEN: '/auth/verify-token',
  },

  // Clinic endpoints
  CLINICS: {
    LIST: '/clinics',
    CREATE: '/clinics',
    GET: (id: number) => `/clinics/${id}`,
    UPDATE: (id: number) => `/clinics/${id}`,
    DELETE: (id: number) => `/clinics/${id}`,
  },

  // Client endpoints
  CLIENTS: {
    LIST: '/clients',
    CREATE: '/clients',
    GET: (id: number) => `/clients/${id}`,
    UPDATE: (id: number) => `/clients/${id}`,
    DELETE: (id: number) => `/clients/${id}`,
    BY_CLINIC: (clinicId: number) => `/clients/clinic/${clinicId}`,
  },

  // Job Order endpoints
  JOB_ORDERS: {
    LIST: '/job-orders',
    CREATE: '/job-orders',
    GET: (id: number) => `/job-orders/${id}`,
    UPDATE: (id: number) => `/job-orders/${id}`,
    DELETE: (id: number) => `/job-orders/${id}`,
    UPDATE_STATUS: (id: number) => `/job-orders/${id}/status`,
    BY_CLIENT: (clientId: number) => `/job-orders/client/${clientId}`,
    BY_STATUS: (status: string) => `/job-orders/status/${status}`,
  },

  // Dashboard endpoints
  DASHBOARD: {
    STATS: '/dashboard/stats',
    JOB_ORDERS_BY_STATUS: '/dashboard/job-orders-by-status',
    COMPLETION_RATE: '/dashboard/completion-rate',
    RECENT_JOB_ORDERS: '/dashboard/recent-job-orders',
    RECENT_ACTIVITIES: '/dashboard/recent-activities',
  },

  // User endpoints
  USERS: {
    LIST: '/users',
    CREATE: '/users',
    GET: (id: number) => `/users/${id}`,
    UPDATE: (id: number) => `/users/${id}`,
    DELETE: (id: number) => `/users/${id}`,
    UPDATE_STATUS: (id: number) => `/users/${id}/status`,
    CURRENT: '/users/me',
  },

  // Payment endpoints
  PAYMENTS: {
    LIST: '/payments',
    CREATE: '/payments',
    GET: (id: number) => `/payments/${id}`,
    UPDATE: (id: number) => `/payments/${id}`,
    DELETE: (id: number) => `/payments/${id}`,
    UPDATE_STATUS: (id: number) => `/payments/${id}/status`,
    BY_JOB_ORDER: (jobOrderId: number) => `/payments/job-order/${jobOrderId}`,
  },

  // Invitation endpoints
  INVITATIONS: {
    LIST: '/invitations',
    CREATE: '/invitations',
    GET: (id: number) => `/invitations/${id}`,
    DELETE: (id: number) => `/invitations/${id}`,
    VERIFY: '/invitations/verify',
  },
}

// ============================================================================
// USER ROLES
// ============================================================================

export const USER_ROLES = {
  ADMIN: 'admin',
  STAFF: 'staff',
  TECHNICIAN: 'technician',
} as const

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES]

export const ROLE_LABELS: Record<UserRole, string> = {
  [USER_ROLES.ADMIN]: 'Administrator',
  [USER_ROLES.STAFF]: 'Staff',
  [USER_ROLES.TECHNICIAN]: 'Technician',
}

// ============================================================================
// USER STATUSES
// ============================================================================

export const USER_STATUSES = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
} as const

export type UserStatus = (typeof USER_STATUSES)[keyof typeof USER_STATUSES]

export const USER_STATUS_LABELS: Record<UserStatus, string> = {
  [USER_STATUSES.ACTIVE]: 'Active',
  [USER_STATUSES.INACTIVE]: 'Inactive',
  [USER_STATUSES.SUSPENDED]: 'Suspended',
}

export const USER_STATUS_COLORS: Record<UserStatus, string> = {
  [USER_STATUSES.ACTIVE]: 'bg-green-100 text-green-800',
  [USER_STATUSES.INACTIVE]: 'bg-gray-100 text-gray-800',
  [USER_STATUSES.SUSPENDED]: 'bg-red-100 text-red-800',
}

// ============================================================================
// JOB ORDER STATUSES
// ============================================================================

export const JOB_ORDER_STATUSES = {
  NEW: 'new',
  IN_PROGRESS: 'in-progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  ACCEPTED: 'accepted',
  DECLINED: 'declined',
} as const

export type JobOrderStatus = (typeof JOB_ORDER_STATUSES)[keyof typeof JOB_ORDER_STATUSES]

export const JOB_ORDER_STATUS_LABELS: Record<JobOrderStatus, string> = {
  [JOB_ORDER_STATUSES.NEW]: 'New',
  [JOB_ORDER_STATUSES.IN_PROGRESS]: 'In Progress',
  [JOB_ORDER_STATUSES.COMPLETED]: 'Completed',
  [JOB_ORDER_STATUSES.CANCELLED]: 'Cancelled',
  [JOB_ORDER_STATUSES.ACCEPTED]: 'Accepted',
  [JOB_ORDER_STATUSES.DECLINED]: 'Declined',
}

export const JOB_ORDER_STATUS_COLORS: Record<JobOrderStatus, string> = {
  [JOB_ORDER_STATUSES.NEW]: 'bg-blue-100 text-blue-800',
  [JOB_ORDER_STATUSES.IN_PROGRESS]: 'bg-yellow-100 text-yellow-800',
  [JOB_ORDER_STATUSES.COMPLETED]: 'bg-green-100 text-green-800',
  [JOB_ORDER_STATUSES.CANCELLED]: 'bg-red-100 text-red-800',
  [JOB_ORDER_STATUSES.ACCEPTED]: 'bg-green-100 text-green-800',
  [JOB_ORDER_STATUSES.DECLINED]: 'bg-red-100 text-red-800',
}

// ============================================================================
// PAYMENT STATUSES
// ============================================================================

export const PAYMENT_STATUSES = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded',
} as const

export type PaymentStatus = (typeof PAYMENT_STATUSES)[keyof typeof PAYMENT_STATUSES]

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  [PAYMENT_STATUSES.PENDING]: 'Pending',
  [PAYMENT_STATUSES.COMPLETED]: 'Completed',
  [PAYMENT_STATUSES.FAILED]: 'Failed',
  [PAYMENT_STATUSES.REFUNDED]: 'Refunded',
}

export const PAYMENT_STATUS_COLORS: Record<PaymentStatus, string> = {
  [PAYMENT_STATUSES.PENDING]: 'bg-yellow-100 text-yellow-800',
  [PAYMENT_STATUSES.COMPLETED]: 'bg-green-100 text-green-800',
  [PAYMENT_STATUSES.FAILED]: 'bg-red-100 text-red-800',
  [PAYMENT_STATUSES.REFUNDED]: 'bg-blue-100 text-blue-800',
}

// ============================================================================
// INVITATION STATUSES
// ============================================================================

export const INVITATION_STATUSES = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  EXPIRED: 'expired',
} as const

export type InvitationStatus = (typeof INVITATION_STATUSES)[keyof typeof INVITATION_STATUSES]

export const INVITATION_STATUS_LABELS: Record<InvitationStatus, string> = {
  [INVITATION_STATUSES.PENDING]: 'Pending',
  [INVITATION_STATUSES.ACCEPTED]: 'Accepted',
  [INVITATION_STATUSES.EXPIRED]: 'Expired',
}

export const INVITATION_STATUS_COLORS: Record<InvitationStatus, string> = {
  [INVITATION_STATUSES.PENDING]: 'bg-blue-100 text-blue-800',
  [INVITATION_STATUSES.ACCEPTED]: 'bg-green-100 text-green-800',
  [INVITATION_STATUSES.EXPIRED]: 'bg-red-100 text-red-800',
}

// ============================================================================
// PAGINATION DEFAULTS
// ============================================================================

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  DEFAULT_SORT_BY: 'createdAt',
  DEFAULT_SORT_ORDER: 'desc' as const,
  PAGE_SIZE_OPTIONS: [5, 10, 25, 50, 100],
} as const

// ============================================================================
// API CONFIGURATION
// ============================================================================

export const API_CONFIG = {
  BASE_URL:
    (typeof process !== 'undefined' && process.env?.REACT_APP_API_URL) ||
    'http://localhost:5000/api',
  TIMEOUT: 30000, // 30 seconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
  RETRY_BACKOFF_MULTIPLIER: 2,
} as const

// ============================================================================
// VALIDATION RULES
// ============================================================================

export const VALIDATION_RULES = {
  EMAIL: {
    PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    MIN_LENGTH: 5,
    MAX_LENGTH: 255,
  },
  PASSWORD: {
    MIN_LENGTH: 8,
    REQUIRE_UPPERCASE: true,
    REQUIRE_LOWERCASE: true,
    REQUIRE_NUMBER: true,
    REQUIRE_SPECIAL_CHAR: false,
  },
  NAME: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 100,
  },
  PHONE: {
    PATTERN: /^[\d\s\-\+\(\)]+$/,
    MIN_LENGTH: 10,
    MAX_LENGTH: 20,
  },
  URL: {
    PATTERN: /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/,
  },
} as const

// ============================================================================
// DATE AND TIME FORMATS
// ============================================================================

export const DATE_FORMATS = {
  DISPLAY_DATE: 'MM/dd/yyyy',
  DISPLAY_TIME: 'hh:mm a',
  DISPLAY_DATETIME: 'MM/dd/yyyy hh:mm a',
  ISO_DATE: 'yyyy-MM-dd',
  ISO_DATETIME: "yyyy-MM-dd'T'HH:mm:ss",
} as const

// ============================================================================
// NOTIFICATION SETTINGS
// ============================================================================

export const NOTIFICATION = {
  AUTO_DISMISS_DURATION: 3000, // 3 seconds
  POSITION: 'top-right' as const,
  MAX_NOTIFICATIONS: 5,
} as const

// ============================================================================
// ERROR MESSAGES
// ============================================================================

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network connection failed. Please check your internet connection.',
  TIMEOUT_ERROR: 'Request timed out. Please try again.',
  UNAUTHORIZED: 'Your session has expired. Please log in again.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  NOT_FOUND: 'The requested resource was not found.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  SERVER_ERROR: 'An unexpected error occurred. Please try again later.',
  RATE_LIMIT: 'Too many requests. Please wait a moment and try again.',
  INVALID_EMAIL: 'Please enter a valid email address.',
  INVALID_PASSWORD: 'Password must be at least 8 characters with uppercase, lowercase, and number.',
  REQUIRED_FIELD: 'This field is required.',
  INVALID_PHONE: 'Please enter a valid phone number.',
} as const

// ============================================================================
// SUCCESS MESSAGES
// ============================================================================

export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Successfully logged in.',
  LOGOUT_SUCCESS: 'Successfully logged out.',
  REGISTRATION_SUCCESS: 'Account created successfully.',
  CREATE_SUCCESS: 'Created successfully.',
  UPDATE_SUCCESS: 'Updated successfully.',
  DELETE_SUCCESS: 'Deleted successfully.',
  PASSWORD_RESET_SUCCESS: 'Password reset successfully.',
  INVITATION_SENT: 'Invitation sent successfully.',
  COPY_SUCCESS: 'Copied to clipboard.',
} as const

// ============================================================================
// FEATURE FLAGS
// ============================================================================

export const FEATURE_FLAGS = {
  ENABLE_OFFLINE_MODE: false,
  ENABLE_REAL_TIME_UPDATES: false,
  ENABLE_ANALYTICS: true,
  ENABLE_ERROR_TRACKING: true,
  ENABLE_PERFORMANCE_MONITORING: true,
} as const

// ============================================================================
// CACHE SETTINGS
// ============================================================================

export const CACHE_SETTINGS = {
  LIST_CACHE_DURATION: 5 * 60 * 1000, // 5 minutes
  DETAIL_CACHE_DURATION: 10 * 60 * 1000, // 10 minutes
  DASHBOARD_CACHE_DURATION: 5 * 60 * 1000, // 5 minutes
  USER_CACHE_DURATION: 30 * 60 * 1000, // 30 minutes
} as const

// ============================================================================
// ROUTE PATHS
// ============================================================================

export const ROUTES = {
  // Public routes
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password/:token',

  // Protected routes
  DASHBOARD: '/dashboard',

  // Clinic routes
  CLINICS: '/clinics',
  CLINIC_DETAIL: '/clinics/:id',
  CLINIC_CREATE: '/clinics/create',
  CLINIC_EDIT: '/clinics/:id/edit',

  // Client routes
  CLIENTS: '/clients',
  CLIENT_DETAIL: '/clients/:id',
  CLIENT_CREATE: '/clients/create',
  CLIENT_EDIT: '/clients/:id/edit',

  // Job Order routes
  JOB_ORDERS: '/job-orders',
  JOB_ORDER_DETAIL: '/job-orders/:id',
  JOB_ORDER_CREATE: '/job-orders/create',
  JOB_ORDER_EDIT: '/job-orders/:id/edit',

  // User routes
  USERS: '/users',
  USER_DETAIL: '/users/:id',
  USER_CREATE: '/users/create',
  USER_EDIT: '/users/:id/edit',

  // Payment routes
  PAYMENTS: '/payments',
  PAYMENT_DETAIL: '/payments/:id',
  PAYMENT_CREATE: '/payments/create',
  PAYMENT_EDIT: '/payments/:id/edit',

  // Invitation routes
  INVITATIONS: '/invitations',
  INVITATION_CREATE: '/invitations/create',

  // Error routes
  NOT_FOUND: '/404',
  UNAUTHORIZED: '/401',
  FORBIDDEN: '/403',
} as const

// ============================================================================
// LOCAL STORAGE KEYS
// ============================================================================

export const LOCAL_STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_DATA: 'user_data',
  LANGUAGE: 'language',
  THEME: 'theme',
  SIDEBAR_COLLAPSED: 'sidebar_collapsed',
  RECENT_SEARCHES: 'recent_searches',
  DASHBOARD_FILTERS: 'dashboard_filters',
} as const

// ============================================================================
// DEBOUNCE DELAYS
// ============================================================================

export const DEBOUNCE_DELAYS = {
  SEARCH: 300, // 300ms
  FILTER: 500, // 500ms
  RESIZE: 250, // 250ms
  SCROLL: 200, // 200ms
} as const

// ============================================================================
// ANIMATION DURATIONS
// ============================================================================

export const ANIMATION_DURATIONS = {
  FAST: 150, // 150ms
  NORMAL: 300, // 300ms
  SLOW: 500, // 500ms
} as const

// ============================================================================
// BREAKPOINTS
// ============================================================================

export const BREAKPOINTS = {
  MOBILE: 320,
  MOBILE_MAX: 767,
  TABLET: 768,
  TABLET_MAX: 1023,
  DESKTOP: 1024,
} as const

// ============================================================================
// ROLE-BASED FEATURE ACCESS
// ============================================================================

export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  [USER_ROLES.ADMIN]: [
    'view_dashboard',
    'manage_clinics',
    'manage_clients',
    'manage_job_orders',
    'manage_users',
    'manage_payments',
    'manage_invitations',
    'view_reports',
    'manage_settings',
  ],
  [USER_ROLES.STAFF]: [
    'view_dashboard',
    'view_clinics',
    'manage_clients',
    'manage_job_orders',
    'manage_payments',
    'view_users',
  ],
  [USER_ROLES.TECHNICIAN]: ['view_dashboard', 'view_job_orders', 'update_job_order_status'],
}

// ============================================================================
// EXPORT ALL CONSTANTS
// ============================================================================

export default {
  API_ENDPOINTS,
  USER_ROLES,
  ROLE_LABELS,
  USER_STATUSES,
  USER_STATUS_LABELS,
  USER_STATUS_COLORS,
  JOB_ORDER_STATUSES,
  JOB_ORDER_STATUS_LABELS,
  JOB_ORDER_STATUS_COLORS,
  PAYMENT_STATUSES,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_COLORS,
  INVITATION_STATUSES,
  INVITATION_STATUS_LABELS,
  INVITATION_STATUS_COLORS,
  PAGINATION,
  API_CONFIG,
  VALIDATION_RULES,
  DATE_FORMATS,
  NOTIFICATION,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  FEATURE_FLAGS,
  CACHE_SETTINGS,
  ROUTES,
  LOCAL_STORAGE_KEYS,
  DEBOUNCE_DELAYS,
  ANIMATION_DURATIONS,
  BREAKPOINTS,
  ROLE_PERMISSIONS,
}

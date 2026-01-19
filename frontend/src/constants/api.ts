/**
 * API endpoint constants
 */

export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  LOGOUT: '/auth/logout',
  ME: '/auth/me',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',
  VALIDATE_RESET: '/auth/validate-reset',

  // Clients
  CLIENTS: '/clients',

  // Clinics
  CLINICS: '/clinics',

  // Job Orders
  JOB_ORDERS: '/joborders',
  JOB_ORDERS_RECENT: '/joborders/recent',

  // Stats
  DASHBOARD_STATS: '/stats/dashboard',

  // Users
  USERS: '/users',

  // Search
  SEARCH: '/search',
};

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'hjm_auth_token',
  USER: 'hjm_user',
  DARK_MODE: 'darkMode',
  UI_SCALE: 'uiScale',
};

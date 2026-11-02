/**
 * Environment variable utility
 * Handles both Vite (import.meta.env) and Node.js (process.env)
 */

export const getEnv = (key: string, fallback: string = ''): string => {
  // In browser/Vite environment, import.meta.env is available
  // In Node.js/Jest environment, process.env is available

  // Try process.env first (for Jest compatibility)
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key] as string
  }

  return fallback
}

/**
 * Environment configuration
 */
export const envConfig = {
  apiBaseUrl: getEnv('VITE_API_BASE_URL', 'http://localhost:5000/api'),
  apiTimeout: parseInt(getEnv('VITE_API_TIMEOUT', '30000'), 10),
  tokenKey: getEnv('VITE_TOKEN_KEY', 'auth_token'),
  logLevel: getEnv('VITE_LOG_LEVEL', 'info'),
  enableConsoleLog: getEnv('VITE_ENABLE_CONSOLE_LOG', 'true') === 'true',
  environment: getEnv('NODE_ENV', 'development'),
}

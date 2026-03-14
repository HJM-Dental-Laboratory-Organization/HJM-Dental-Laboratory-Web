/**
 * Helper Functions and Utilities
 * Common utility functions for array, object, string operations and type checking
 * Validates: Requirements 17 (Data Formatting and Display)
 */

/**
 * Array Operations
 */

/**
 * Flatten nested array to single level
 * @param arr - Array to flatten
 * @returns Flattened array
 * @example
 * flatten([1, [2, 3], [4, [5]]]) // [1, 2, 3, 4, [5]]
 */
export const flatten = <T>(arr: T[][]): T[] => {
  return arr.reduce((acc, val) => acc.concat(val), []);
};

/**
 * Get unique values from array
 * @param arr - Array to get unique values from
 * @param key - Optional key for objects
 * @returns Array with unique values
 * @example
 * unique([1, 2, 2, 3]) // [1, 2, 3]
 * unique([{id: 1}, {id: 2}, {id: 1}], 'id') // [{id: 1}, {id: 2}]
 */
export const unique = <T>(arr: T[], key?: keyof T): T[] => {
  if (key) {
    const seen = new Set();
    return arr.filter((item) => {
      const value = item[key];
      if (seen.has(value)) return false;
      seen.add(value);
      return true;
    });
  }
  return Array.from(new Set(arr));
};

/**
 * Group array items by key
 * @param arr - Array to group
 * @param key - Key to group by
 * @returns Object with grouped items
 * @example
 * groupBy([{type: 'a', val: 1}, {type: 'b', val: 2}, {type: 'a', val: 3}], 'type')
 * // { a: [{type: 'a', val: 1}, {type: 'a', val: 3}], b: [{type: 'b', val: 2}] }
 */
export const groupBy = <T extends Record<string, any>>(
  arr: T[],
  key: keyof T
): Record<string, T[]> => {
  return arr.reduce(
    (acc, item) => {
      const groupKey = String(item[key]);
      if (!acc[groupKey]) {
        acc[groupKey] = [];
      }
      acc[groupKey].push(item);
      return acc;
    },
    {} as Record<string, T[]>
  );
};

/**
 * Check if array is empty
 * @param arr - Array to check
 * @returns True if array is empty
 */
export const isEmpty = (arr: any[]): boolean => {
  return !arr || arr.length === 0;
};

/**
 * Get first element of array
 * @param arr - Array
 * @returns First element or undefined
 */
export const first = <T>(arr: T[]): T | undefined => {
  return arr?.[0];
};

/**
 * Get last element of array
 * @param arr - Array
 * @returns Last element or undefined
 */
export const last = <T>(arr: T[]): T | undefined => {
  return arr?.[arr.length - 1];
};

/**
 * Object Operations
 */

/**
 * Merge multiple objects
 * @param objects - Objects to merge
 * @returns Merged object
 * @example
 * merge({a: 1}, {b: 2}, {c: 3}) // {a: 1, b: 2, c: 3}
 */
export const merge = <T extends Record<string, any>>(...objects: T[]): T => {
  return objects.reduce((acc, obj) => ({ ...acc, ...obj }), {} as T);
};

/**
 * Pick specific keys from object
 * @param obj - Object to pick from
 * @param keys - Keys to pick
 * @returns New object with only picked keys
 * @example
 * pick({a: 1, b: 2, c: 3}, ['a', 'c']) // {a: 1, c: 3}
 */
export const pick = <T extends Record<string, any>, K extends keyof T>(
  obj: T,
  keys: K[]
): Pick<T, K> => {
  return keys.reduce(
    (acc, key) => {
      acc[key] = obj[key];
      return acc;
    },
    {} as Pick<T, K>
  );
};

/**
 * Omit specific keys from object
 * @param obj - Object to omit from
 * @param keys - Keys to omit
 * @returns New object without omitted keys
 * @example
 * omit({a: 1, b: 2, c: 3}, ['b']) // {a: 1, c: 3}
 */
export const omit = <T extends Record<string, any>, K extends keyof T>(
  obj: T,
  keys: K[]
): Omit<T, K> => {
  const keysSet = new Set(keys as (string | number | symbol)[]);
  return Object.keys(obj).reduce(
    (acc, key) => {
      if (!keysSet.has(key)) {
        (acc as any)[key] = obj[key as keyof T];
      }
      return acc;
    },
    {} as Omit<T, K>
  );
};

/**
 * Check if object is empty
 * @param obj - Object to check
 * @returns True if object is empty
 */
export const isEmptyObject = (obj: Record<string, any>): boolean => {
  return Object.keys(obj).length === 0;
};

/**
 * Get nested value from object
 * @param obj - Object to get value from
 * @param path - Dot-separated path (e.g., 'user.profile.name')
 * @param defaultValue - Default value if path not found
 * @returns Value at path or default value
 * @example
 * getNestedValue({user: {profile: {name: 'John'}}}, 'user.profile.name') // 'John'
 */
export const getNestedValue = <T = any>(
  obj: Record<string, any>,
  path: string,
  defaultValue?: T
): T => {
  const keys = path.split('.');
  let value: any = obj;

  for (const key of keys) {
    if (value && typeof value === 'object' && key in value) {
      value = value[key];
    } else {
      return defaultValue as T;
    }
  }

  return value as T;
};

/**
 * String Operations
 */

/**
 * Capitalize first letter of string
 * @param str - String to capitalize
 * @returns Capitalized string
 * @example
 * capitalize('hello') // 'Hello'
 */
export const capitalize = (str: string): string => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
};

/**
 * Convert string to title case
 * @param str - String to convert
 * @returns Title case string
 * @example
 * titleCase('hello world') // 'Hello World'
 */
export const titleCase = (str: string): string => {
  if (!str) return '';
  return str
    .split(' ')
    .map((word) => capitalize(word))
    .join(' ');
};

/**
 * Truncate string to specified length
 * @param str - String to truncate
 * @param length - Maximum length
 * @param suffix - Suffix to add (default: '...')
 * @returns Truncated string
 * @example
 * truncate('Hello World', 5) // 'Hello...'
 */
export const truncate = (str: string, length: number, suffix: string = '...'): string => {
  if (!str || str.length <= length) return str;
  return str.slice(0, length) + suffix;
};

/**
 * Convert string to slug format
 * @param str - String to slugify
 * @returns Slug string
 * @example
 * slugify('Hello World') // 'hello-world'
 */
export const slugify = (str: string): string => {
  if (!str) return '';
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

/**
 * Check if string is empty or whitespace
 * @param str - String to check
 * @returns True if string is empty or whitespace
 */
export const isEmptyString = (str: string): boolean => {
  return !str || str.trim().length === 0;
};

/**
 * Repeat string n times
 * @param str - String to repeat
 * @param count - Number of times to repeat
 * @returns Repeated string
 * @example
 * repeat('ab', 3) // 'ababab'
 */
export const repeat = (str: string, count: number): string => {
  return str.repeat(Math.max(0, count));
};

/**
 * Type Checking Utilities
 */

/**
 * Check if value is null or undefined
 * @param value - Value to check
 * @returns True if value is null or undefined
 */
export const isNil = (value: any): value is null | undefined => {
  return value === null || value === undefined;
};

/**
 * Check if value is a string
 * @param value - Value to check
 * @returns True if value is a string
 */
export const isString = (value: any): value is string => {
  return typeof value === 'string';
};

/**
 * Check if value is a number
 * @param value - Value to check
 * @returns True if value is a number
 */
export const isNumber = (value: any): value is number => {
  return typeof value === 'number' && !isNaN(value);
};

/**
 * Check if value is a boolean
 * @param value - Value to check
 * @returns True if value is a boolean
 */
export const isBoolean = (value: any): value is boolean => {
  return typeof value === 'boolean';
};

/**
 * Check if value is an object
 * @param value - Value to check
 * @returns True if value is an object
 */
export const isObject = (value: any): value is Record<string, any> => {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
};

/**
 * Check if value is an array
 * @param value - Value to check
 * @returns True if value is an array
 */
export const isArray = (value: any): value is any[] => {
  return Array.isArray(value);
};

/**
 * Check if value is a function
 * @param value - Value to check
 * @returns True if value is a function
 */
export const isFunction = (value: any): value is Function => {
  return typeof value === 'function';
};

/**
 * Check if value is a Date
 * @param value - Value to check
 * @returns True if value is a Date
 */
export const isDate = (value: any): value is Date => {
  return value instanceof Date;
};

/**
 * Common Utility Functions
 */

/**
 * Generate random string
 * @param length - Length of string to generate
 * @returns Random string
 */
export const randomString = (length: number = 10): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

/**
 * Generate random number between min and max
 * @param min - Minimum value
 * @param max - Maximum value
 * @returns Random number
 */
export const randomNumber = (min: number = 0, max: number = 100): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

/**
 * Debounce function execution
 * @param fn - Function to debounce
 * @param delay - Delay in milliseconds
 * @returns Debounced function
 */
export const debounce = <T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
};

/**
 * Throttle function execution
 * @param fn - Function to throttle
 * @param delay - Delay in milliseconds
 * @returns Throttled function
 */
export const throttle = <T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let lastCall = 0;
  return (...args: Parameters<T>) => {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      fn(...args);
    }
  };
};

/**
 * Retry function execution with exponential backoff
 * @param fn - Function to retry
 * @param maxAttempts - Maximum number of attempts
 * @param delay - Initial delay in milliseconds
 * @returns Promise that resolves with function result
 */
export const retry = async <T>(
  fn: () => Promise<T>,
  maxAttempts: number = 3,
  delay: number = 1000
): Promise<T> => {
  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, delay * Math.pow(2, attempt - 1)));
      }
    }
  }

  throw lastError;
};

/**
 * Deep clone object
 * @param obj - Object to clone
 * @returns Cloned object
 */
export const deepClone = <T>(obj: T): T => {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj.getTime()) as any;
  if (obj instanceof Array) return obj.map((item) => deepClone(item)) as any;
  if (obj instanceof Object) {
    const cloned = {} as T;
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        cloned[key] = deepClone(obj[key]);
      }
    }
    return cloned;
  }
  return obj;
};

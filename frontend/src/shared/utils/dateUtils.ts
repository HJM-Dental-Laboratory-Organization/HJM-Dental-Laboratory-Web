/**
 * Date Utilities
 * Date manipulation and utility functions
 * Validates: Requirements 17 (Data Formatting and Display)
 */

/**
 * Date Arithmetic
 */

/**
 * Add days to a date
 * @param date - Date to add days to
 * @param days - Number of days to add
 * @returns New date with days added
 * @example
 * addDays(new Date('2024-01-15'), 5) // 2024-01-20
 */
export const addDays = (date: Date, days: number): Date => {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

/**
 * Add weeks to a date
 * @param date - Date to add weeks to
 * @param weeks - Number of weeks to add
 * @returns New date with weeks added
 */
export const addWeeks = (date: Date, weeks: number): Date => {
  return addDays(date, weeks * 7)
}

/**
 * Add months to a date
 * @param date - Date to add months to
 * @param months - Number of months to add
 * @returns New date with months added
 */
export const addMonths = (date: Date, months: number): Date => {
  const result = new Date(date)
  result.setMonth(result.getMonth() + months)
  return result
}

/**
 * Add years to a date
 * @param date - Date to add years to
 * @param years - Number of years to add
 * @returns New date with years added
 */
export const addYears = (date: Date, years: number): Date => {
  const result = new Date(date)
  result.setFullYear(result.getFullYear() + years)
  return result
}

/**
 * Subtract days from a date
 * @param date - Date to subtract days from
 * @param days - Number of days to subtract
 * @returns New date with days subtracted
 */
export const subtractDays = (date: Date, days: number): Date => {
  return addDays(date, -days)
}

/**
 * Subtract months from a date
 * @param date - Date to subtract months from
 * @param months - Number of months to subtract
 * @returns New date with months subtracted
 */
export const subtractMonths = (date: Date, months: number): Date => {
  return addMonths(date, -months)
}

/**
 * Date Range Operations
 */

/**
 * Get start of day (00:00:00)
 * @param date - Date to get start of day for
 * @returns Date at start of day
 */
export const startOfDay = (date: Date): Date => {
  const result = new Date(date)
  result.setHours(0, 0, 0, 0)
  return result
}

/**
 * Get end of day (23:59:59)
 * @param date - Date to get end of day for
 * @returns Date at end of day
 */
export const endOfDay = (date: Date): Date => {
  const result = new Date(date)
  result.setHours(23, 59, 59, 999)
  return result
}

/**
 * Get start of month
 * @param date - Date to get start of month for
 * @returns Date at start of month
 */
export const startOfMonth = (date: Date): Date => {
  const result = new Date(date)
  result.setDate(1)
  result.setHours(0, 0, 0, 0)
  return result
}

/**
 * Get end of month
 * @param date - Date to get end of month for
 * @returns Date at end of month
 */
export const endOfMonth = (date: Date): Date => {
  const result = new Date(date)
  result.setMonth(result.getMonth() + 1)
  result.setDate(0)
  result.setHours(23, 59, 59, 999)
  return result
}

/**
 * Get start of year
 * @param date - Date to get start of year for
 * @returns Date at start of year
 */
export const startOfYear = (date: Date): Date => {
  const result = new Date(date)
  result.setMonth(0)
  result.setDate(1)
  result.setHours(0, 0, 0, 0)
  return result
}

/**
 * Get end of year
 * @param date - Date to get end of year for
 * @returns Date at end of year
 */
export const endOfYear = (date: Date): Date => {
  const result = new Date(date)
  result.setMonth(11)
  result.setDate(31)
  result.setHours(23, 59, 59, 999)
  return result
}

/**
 * Date Comparison Utilities
 */

/**
 * Check if date is today
 * @param date - Date to check
 * @returns True if date is today
 */
export const isToday = (date: Date): boolean => {
  const today = new Date()
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  )
}

/**
 * Check if date is in the past
 * @param date - Date to check
 * @returns True if date is in the past
 */
export const isPast = (date: Date): boolean => {
  return date < new Date()
}

/**
 * Check if date is in the future
 * @param date - Date to check
 * @returns True if date is in the future
 */
export const isFuture = (date: Date): boolean => {
  return date > new Date()
}

/**
 * Check if two dates are the same day
 * @param date1 - First date
 * @param date2 - Second date
 * @returns True if dates are the same day
 */
export const isSameDay = (date1: Date, date2: Date): boolean => {
  return (
    date1.getDate() === date2.getDate() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getFullYear() === date2.getFullYear()
  )
}

/**
 * Check if two dates are the same month
 * @param date1 - First date
 * @param date2 - Second date
 * @returns True if dates are the same month
 */
export const isSameMonth = (date1: Date, date2: Date): boolean => {
  return date1.getMonth() === date2.getMonth() && date1.getFullYear() === date2.getFullYear()
}

/**
 * Check if two dates are the same year
 * @param date1 - First date
 * @param date2 - Second date
 * @returns True if dates are the same year
 */
export const isSameYear = (date1: Date, date2: Date): boolean => {
  return date1.getFullYear() === date2.getFullYear()
}

/**
 * Get difference in days between two dates
 * @param date1 - First date
 * @param date2 - Second date
 * @returns Number of days between dates
 */
export const differenceInDays = (date1: Date, date2: Date): number => {
  const msPerDay = 24 * 60 * 60 * 1000
  return Math.floor((date1.getTime() - date2.getTime()) / msPerDay)
}

/**
 * Get difference in months between two dates
 * @param date1 - First date
 * @param date2 - Second date
 * @returns Number of months between dates
 */
export const differenceInMonths = (date1: Date, date2: Date): number => {
  return date1.getMonth() - date2.getMonth() + 12 * (date1.getFullYear() - date2.getFullYear())
}

/**
 * Relative Date Formatting
 */

/**
 * Get relative date string (e.g., "2 days ago")
 * @param date - Date to format
 * @returns Relative date string
 * @example
 * getRelativeDate(new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)) // "2 days ago"
 */
export const getRelativeDate = (date: Date): string => {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)
  const diffWeeks = Math.floor(diffDays / 7)
  const diffMonths = Math.floor(diffDays / 30)
  const diffYears = Math.floor(diffDays / 365)

  if (diffSecs < 60) {
    return 'just now'
  } else if (diffMins < 60) {
    return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`
  } else if (diffHours < 24) {
    return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
  } else if (diffDays < 7) {
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
  } else if (diffWeeks < 4) {
    return `${diffWeeks} week${diffWeeks > 1 ? 's' : ''} ago`
  } else if (diffMonths < 12) {
    return `${diffMonths} month${diffMonths > 1 ? 's' : ''} ago`
  } else {
    return `${diffYears} year${diffYears > 1 ? 's' : ''} ago`
  }
}

/**
 * Get relative date string for future dates (e.g., "in 2 days")
 * @param date - Date to format
 * @returns Relative date string
 */
export const getRelativeDateFuture = (date: Date): string => {
  const now = new Date()
  const diffMs = date.getTime() - now.getTime()
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)
  const diffWeeks = Math.floor(diffDays / 7)
  const diffMonths = Math.floor(diffDays / 30)
  const diffYears = Math.floor(diffDays / 365)

  if (diffSecs < 60) {
    return 'in a moment'
  } else if (diffMins < 60) {
    return `in ${diffMins} minute${diffMins > 1 ? 's' : ''}`
  } else if (diffHours < 24) {
    return `in ${diffHours} hour${diffHours > 1 ? 's' : ''}`
  } else if (diffDays < 7) {
    return `in ${diffDays} day${diffDays > 1 ? 's' : ''}`
  } else if (diffWeeks < 4) {
    return `in ${diffWeeks} week${diffWeeks > 1 ? 's' : ''}`
  } else if (diffMonths < 12) {
    return `in ${diffMonths} month${diffMonths > 1 ? 's' : ''}`
  } else {
    return `in ${diffYears} year${diffYears > 1 ? 's' : ''}`
  }
}

/**
 * Get day name from date
 * @param date - Date to get day name for
 * @returns Day name (e.g., "Monday")
 */
export const getDayName = (date: Date): string => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  return days[date.getDay()]
}

/**
 * Get month name from date
 * @param date - Date to get month name for
 * @returns Month name (e.g., "January")
 */
export const getMonthName = (date: Date): string => {
  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ]
  return months[date.getMonth()]
}

/**
 * Check if year is leap year
 * @param year - Year to check
 * @returns True if year is leap year
 */
export const isLeapYear = (year: number): boolean => {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

/**
 * Get number of days in month
 * @param date - Date in the month
 * @returns Number of days in month
 */
export const getDaysInMonth = (date: Date): number => {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
}

/**
 * Format an ISO/date string as short locale date (e.g. "Dec 3, 2026")
 */
export const formatShortDate = (
  value?: string | null,
  fallback = 'N/A'
): string => {
  if (!value) return fallback
  const d = new Date(value)
  if (isNaN(d.getTime())) return fallback
  return d.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

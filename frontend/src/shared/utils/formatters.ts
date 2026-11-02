/**
 * Data Formatters
 * Comprehensive formatting functions for displaying data in readable format
 * Validates: Requirements 17 (Data Formatting and Display)
 */

import { format, parse, isValid } from 'date-fns'

/**
 * Format date as MM/DD/YYYY
 * Validates: Requirements 17.1 (date formatting)
 *
 * @param date - Date string, Date object, or timestamp
 * @param outputFormat - Optional custom format string (default: MM/DD/YYYY)
 * @returns Formatted date string or "-" if invalid
 *
 * @example
 * formatDate('2024-01-15') // "01/15/2024"
 * formatDate(new Date('2024-01-15')) // "01/15/2024"
 * formatDate(null) // "-"
 */
export const formatDate = (
  date: string | Date | number | null | undefined,
  outputFormat: string = 'MM/dd/yyyy',
): string => {
  if (!date) {
    return '-'
  }

  try {
    let dateObj: Date

    if (typeof date === 'string') {
      // Try parsing ISO format first
      dateObj = new Date(date)
      if (!isValid(dateObj)) {
        // Try parsing other common formats
        dateObj = parse(date, 'MM/dd/yyyy', new Date())
      }
    } else if (typeof date === 'number') {
      dateObj = new Date(date)
    } else {
      dateObj = date
    }

    if (!isValid(dateObj)) {
      return '-'
    }

    return format(dateObj, outputFormat)
  } catch {
    return '-'
  }
}

/**
 * Format time as HH:MM AM/PM
 * Validates: Requirements 17.2 (time formatting)
 *
 * @param time - Time string (HH:MM:SS format) or Date object
 * @param outputFormat - Optional custom format string (default: hh:mm a)
 * @returns Formatted time string or "-" if invalid
 *
 * @example
 * formatTime('14:30:00') // "02:30 PM"
 * formatTime('09:15:00') // "09:15 AM"
 * formatTime(null) // "-"
 */
export const formatTime = (
  time: string | Date | null | undefined,
  outputFormat: string = 'hh:mm a',
): string => {
  if (!time) {
    return '-'
  }

  try {
    let dateObj: Date

    if (typeof time === 'string') {
      // Parse time string (HH:MM:SS or HH:MM)
      const timeParts = time.split(':')
      if (timeParts.length < 2) {
        return '-'
      }

      const now = new Date()
      dateObj = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        parseInt(timeParts[0]),
        parseInt(timeParts[1]),
        parseInt(timeParts[2]) || 0,
      )
    } else {
      dateObj = time
    }

    if (!isValid(dateObj)) {
      return '-'
    }

    return format(dateObj, outputFormat)
  } catch {
    return '-'
  }
}

/**
 * Format currency with $ symbol and 2 decimal places
 * Validates: Requirements 17.3 (currency formatting)
 *
 * @param amount - Numeric amount to format
 * @param currencySymbol - Optional currency symbol (default: $)
 * @param decimalPlaces - Optional decimal places (default: 2)
 * @returns Formatted currency string or "-" if invalid
 *
 * @example
 * formatCurrency(1234.5) // "$1,234.50"
 * formatCurrency(1000) // "$1,000.00"
 * formatCurrency(null) // "-"
 */
export const formatCurrency = (
  amount: number | string | null | undefined,
  currencySymbol: string = '$',
  decimalPlaces: number = 2,
): string => {
  if (amount === null || amount === undefined || amount === '') {
    return '-'
  }

  try {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount

    if (isNaN(num)) {
      return '-'
    }

    return `${currencySymbol}${num.toLocaleString('en-US', {
      minimumFractionDigits: decimalPlaces,
      maximumFractionDigits: decimalPlaces,
    })}`
  } catch {
    return '-'
  }
}

/**
 * Format percentage with % symbol
 * Validates: Requirements 17.4 (percentage formatting)
 *
 * @param value - Numeric value (0-100 or 0-1)
 * @param decimalPlaces - Optional decimal places (default: 2)
 * @param isDecimal - Whether value is in decimal format (0-1) or percentage (0-100)
 * @returns Formatted percentage string or "-" if invalid
 *
 * @example
 * formatPercentage(75.5) // "75.50%"
 * formatPercentage(0.755) // "75.50%" (when isDecimal=true)
 * formatPercentage(null) // "-"
 */
export const formatPercentage = (
  value: number | string | null | undefined,
  decimalPlaces: number = 2,
  isDecimal: boolean = false,
): string => {
  if (value === null || value === undefined || value === '') {
    return '-'
  }

  try {
    const num = typeof value === 'string' ? parseFloat(value) : value

    if (isNaN(num)) {
      return '-'
    }

    const percentage = isDecimal ? num * 100 : num

    return `${percentage.toFixed(decimalPlaces)}%`
  } catch {
    return '-'
  }
}

/**
 * Format phone number as (XXX) XXX-XXXX
 * Validates: Requirements 17.5 (phone number formatting)
 *
 * @param phone - Phone number string (digits only or with formatting)
 * @returns Formatted phone number or "-" if invalid
 *
 * @example
 * formatPhoneNumber('1234567890') // "(123) 456-7890"
 * formatPhoneNumber('(123) 456-7890') // "(123) 456-7890"
 * formatPhoneNumber(null) // "-"
 */
export const formatPhoneNumber = (phone: string | null | undefined): string => {
  if (!phone) {
    return '-'
  }

  try {
    // Remove all non-digit characters
    const digitsOnly = phone.replace(/\D/g, '')

    // Check if we have exactly 10 digits
    if (digitsOnly.length !== 10) {
      return '-'
    }

    // Format as (XXX) XXX-XXXX
    return `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3, 6)}-${digitsOnly.slice(6)}`
  } catch {
    return '-'
  }
}

/**
 * Truncate long text with ellipsis
 * Validates: Requirements 17.6 (text truncation)
 *
 * @param text - Text to truncate
 * @param length - Maximum length before truncation
 * @param ellipsis - Optional ellipsis string (default: "...")
 * @returns Truncated text or original if shorter than length
 *
 * @example
 * truncateText('This is a long text', 10) // "This is a..."
 * truncateText('Short', 10) // "Short"
 * truncateText(null) // "-"
 */
export const truncateText = (
  text: string | null | undefined,
  length: number = 50,
  ellipsis: string = '...',
): string => {
  if (!text) {
    return '-'
  }

  if (text.length <= length) {
    return text
  }

  // Subtract ellipsis length from the target length to account for it
  const truncateLength = Math.max(0, length - ellipsis.length)
  return text.substring(0, truncateLength) + ellipsis
}

/**
 * Format status with appropriate labels
 * Validates: Requirements 17.7 (status formatting)
 *
 * @param status - Status value
 * @returns Formatted status label
 *
 * @example
 * formatStatus('new') // "New"
 * formatStatus('in-progress') // "In Progress"
 * formatStatus('completed') // "Completed"
 */
export const formatStatus = (status: string | null | undefined): string => {
  if (!status) {
    return '-'
  }

  const statusMap: Record<string, string> = {
    new: 'New',
    'in-progress': 'In Progress',
    in_progress: 'In Progress',
    inprogress: 'In Progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
    canceled: 'Cancelled',
    accepted: 'Accepted',
    declined: 'Declined',
    pending: 'Pending',
    active: 'Active',
    inactive: 'Inactive',
    suspended: 'Suspended',
    failed: 'Failed',
    refunded: 'Refunded',
  }

  return statusMap[status.toLowerCase()] || status
}

/**
 * Format user roles with appropriate labels
 * Validates: Requirements 17.8 (role formatting)
 *
 * @param role - Role value
 * @returns Formatted role label
 *
 * @example
 * formatRole('admin') // "Administrator"
 * formatRole('staff') // "Staff"
 * formatRole('technician') // "Technician"
 */
export const formatRole = (role: string | null | undefined): string => {
  if (!role) {
    return '-'
  }

  const roleMap: Record<string, string> = {
    admin: 'Administrator',
    staff: 'Staff',
    technician: 'Technician',
    user: 'User',
    guest: 'Guest',
  }

  return roleMap[role.toLowerCase()] || role
}

/**
 * Format empty values as "-" or "N/A"
 * Validates: Requirements 17.9 (empty value formatting)
 *
 * @param value - Value to check
 * @param emptyDisplay - String to display for empty values (default: "-")
 * @returns Original value if not empty, or emptyDisplay if empty
 *
 * @example
 * formatEmptyValue('') // "-"
 * formatEmptyValue(null) // "-"
 * formatEmptyValue('text') // "text"
 * formatEmptyValue(null, 'N/A') // "N/A"
 */
export const formatEmptyValue = (value: any, emptyDisplay: string = '-'): string => {
  if (
    value === null ||
    value === undefined ||
    value === '' ||
    (typeof value === 'string' && value.trim() === '')
  ) {
    return emptyDisplay
  }

  return String(value)
}

/**
 * Format boolean value as Yes/No
 *
 * @param value - Boolean value
 * @param trueLabel - Label for true (default: "Yes")
 * @param falseLabel - Label for false (default: "No")
 * @returns Formatted boolean label
 *
 * @example
 * formatBoolean(true) // "Yes"
 * formatBoolean(false) // "No"
 * formatBoolean(null) // "-"
 */
export const formatBoolean = (
  value: boolean | null | undefined,
  trueLabel: string = 'Yes',
  falseLabel: string = 'No',
): string => {
  if (value === null || value === undefined) {
    return '-'
  }

  return value ? trueLabel : falseLabel
}

/**
 * Format number with thousand separators
 *
 * @param value - Numeric value
 * @param decimalPlaces - Optional decimal places
 * @returns Formatted number string
 *
 * @example
 * formatNumber(1234567) // "1,234,567"
 * formatNumber(1234.567, 2) // "1,234.57"
 */
export const formatNumber = (
  value: number | string | null | undefined,
  decimalPlaces?: number,
): string => {
  if (value === null || value === undefined || value === '') {
    return '-'
  }

  try {
    const num = typeof value === 'string' ? parseFloat(value) : value

    if (isNaN(num)) {
      return '-'
    }

    if (decimalPlaces !== undefined) {
      return num.toLocaleString('en-US', {
        minimumFractionDigits: decimalPlaces,
        maximumFractionDigits: decimalPlaces,
      })
    }

    return num.toLocaleString('en-US')
  } catch {
    return '-'
  }
}

/**
 * Format date and time together
 *
 * @param date - Date string or Date object
 * @param time - Time string or Date object
 * @param dateFormat - Optional date format (default: MM/dd/yyyy)
 * @param timeFormat - Optional time format (default: hh:mm a)
 * @returns Formatted date and time string
 *
 * @example
 * formatDateTime('2024-01-15', '14:30:00') // "01/15/2024 02:30 PM"
 */
export const formatDateTime = (
  date: string | Date | null | undefined,
  time?: string | Date | null | undefined,
  dateFormat: string = 'MM/dd/yyyy',
  timeFormat: string = 'hh:mm a',
): string => {
  const formattedDate = formatDate(date, dateFormat)

  if (!time) {
    return formattedDate
  }

  const formattedTime = formatTime(time, timeFormat)

  if (formattedDate === '-' || formattedTime === '-') {
    return '-'
  }

  return `${formattedDate} ${formattedTime}`
}

/**
 * Format address components into single string
 *
 * @param street - Street address
 * @param city - City
 * @param state - State
 * @param zip - Zip code
 * @returns Formatted address string
 *
 * @example
 * formatAddress('123 Main St', 'New York', 'NY', '10001')
 * // "123 Main St, New York, NY 10001"
 */
export const formatAddress = (
  street?: string | null,
  city?: string | null,
  state?: string | null,
  zip?: string | null,
): string => {
  const parts = [street, city, state, zip]
    .filter((part) => part && part.trim())
    .map((part) => part!.trim())

  if (parts.length === 0) {
    return '-'
  }

  return parts.join(', ')
}

/**
 * Format initials from name
 *
 * @param name - Full name
 * @returns Initials (e.g., "JD" for "John Doe")
 *
 * @example
 * formatInitials('John Doe') // "JD"
 * formatInitials('Jane') // "J"
 */
export const formatInitials = (name: string | null | undefined): string => {
  if (!name) {
    return '-'
  }

  const parts = name.trim().split(/\s+/)
  return parts
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
    .substring(0, 2)
}

/**
 * Format file size in human-readable format
 *
 * @param bytes - File size in bytes
 * @returns Formatted file size (e.g., "1.5 MB")
 *
 * @example
 * formatFileSize(1024) // "1 KB"
 * formatFileSize(1048576) // "1 MB"
 */
export const formatFileSize = (bytes: number | null | undefined): string => {
  if (bytes === null || bytes === undefined || bytes === 0) {
    return '-'
  }

  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let size = bytes
  let unitIndex = 0

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }

  return `${size.toFixed(2)} ${units[unitIndex]}`
}

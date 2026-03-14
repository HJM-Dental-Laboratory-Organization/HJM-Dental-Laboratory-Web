/**
 * Formatters Unit Tests
 * Tests for all data formatting functions
 * Validates: Requirements 17 (Data Formatting and Display)
 */

import {
  formatDate,
  formatTime,
  formatCurrency,
  formatPercentage,
  formatPhoneNumber,
  truncateText,
  formatStatus,
  formatRole,
  formatEmptyValue,
  formatBoolean,
  formatNumber,
  formatDateTime,
  formatAddress,
  formatInitials,
  formatFileSize,
} from './formatters';

describe('formatDate', () => {
  it('should format ISO date string as MM/DD/YYYY', () => {
    expect(formatDate('2024-01-15')).toBe('01/15/2024');
  });

  it('should format Date object as MM/DD/YYYY', () => {
    const date = new Date('2024-01-15');
    expect(formatDate(date)).toBe('01/15/2024');
  });

  it('should format timestamp as MM/DD/YYYY', () => {
    const timestamp = new Date('2024-01-15').getTime();
    expect(formatDate(timestamp)).toBe('01/15/2024');
  });

  it('should return "-" for null date', () => {
    expect(formatDate(null)).toBe('-');
  });

  it('should return "-" for undefined date', () => {
    expect(formatDate(undefined)).toBe('-');
  });

  it('should return "-" for invalid date string', () => {
    expect(formatDate('invalid-date')).toBe('-');
  });

  it('should support custom format', () => {
    expect(formatDate('2024-01-15', 'yyyy-MM-dd')).toBe('2024-01-15');
  });

  it('should handle empty string', () => {
    expect(formatDate('')).toBe('-');
  });
});

describe('formatTime', () => {
  it('should format time string as HH:MM AM/PM', () => {
    expect(formatTime('14:30:00')).toBe('02:30 PM');
  });

  it('should format morning time correctly', () => {
    expect(formatTime('09:15:00')).toBe('09:15 AM');
  });

  it('should format midnight correctly', () => {
    expect(formatTime('00:00:00')).toBe('12:00 AM');
  });

  it('should format noon correctly', () => {
    expect(formatTime('12:00:00')).toBe('12:00 PM');
  });

  it('should return "-" for null time', () => {
    expect(formatTime(null)).toBe('-');
  });

  it('should return "-" for undefined time', () => {
    expect(formatTime(undefined)).toBe('-');
  });

  it('should return "-" for invalid time string', () => {
    expect(formatTime('invalid')).toBe('-');
  });

  it('should handle time without seconds', () => {
    expect(formatTime('14:30')).toBe('02:30 PM');
  });

  it('should support custom format', () => {
    expect(formatTime('14:30:00', 'HH:mm')).toBe('14:30');
  });
});

describe('formatCurrency', () => {
  it('should format number as currency with $ and 2 decimals', () => {
    expect(formatCurrency(1234.5)).toBe('$1,234.50');
  });

  it('should format whole number with .00', () => {
    expect(formatCurrency(1000)).toBe('$1,000.00');
  });

  it('should format small amounts', () => {
    expect(formatCurrency(9.99)).toBe('$9.99');
  });

  it('should format zero', () => {
    expect(formatCurrency(0)).toBe('$0.00');
  });

  it('should return "-" for null amount', () => {
    expect(formatCurrency(null)).toBe('-');
  });

  it('should return "-" for undefined amount', () => {
    expect(formatCurrency(undefined)).toBe('-');
  });

  it('should return "-" for empty string', () => {
    expect(formatCurrency('')).toBe('-');
  });

  it('should parse string numbers', () => {
    expect(formatCurrency('1234.5')).toBe('$1,234.50');
  });

  it('should support custom currency symbol', () => {
    expect(formatCurrency(100, '€')).toBe('€100.00');
  });

  it('should support custom decimal places', () => {
    expect(formatCurrency(100.123, '$', 3)).toBe('$100.123');
  });

  it('should handle large numbers', () => {
    expect(formatCurrency(1000000)).toBe('$1,000,000.00');
  });
});

describe('formatPercentage', () => {
  it('should format percentage with % symbol', () => {
    expect(formatPercentage(75.5)).toBe('75.50%');
  });

  it('should format whole number percentage', () => {
    expect(formatPercentage(100)).toBe('100.00%');
  });

  it('should format zero percentage', () => {
    expect(formatPercentage(0)).toBe('0.00%');
  });

  it('should return "-" for null value', () => {
    expect(formatPercentage(null)).toBe('-');
  });

  it('should return "-" for undefined value', () => {
    expect(formatPercentage(undefined)).toBe('-');
  });

  it('should parse string numbers', () => {
    expect(formatPercentage('75.5')).toBe('75.50%');
  });

  it('should support custom decimal places', () => {
    expect(formatPercentage(75.555, 1)).toBe('75.6%');
  });

  it('should convert decimal to percentage when isDecimal=true', () => {
    expect(formatPercentage(0.755, 2, true)).toBe('75.50%');
  });

  it('should handle decimal format correctly', () => {
    expect(formatPercentage(1, 2, true)).toBe('100.00%');
  });
});

describe('formatPhoneNumber', () => {
  it('should format 10-digit phone number', () => {
    expect(formatPhoneNumber('1234567890')).toBe('(123) 456-7890');
  });

  it('should format already formatted phone number', () => {
    expect(formatPhoneNumber('(123) 456-7890')).toBe('(123) 456-7890');
  });

  it('should handle phone with dashes', () => {
    expect(formatPhoneNumber('123-456-7890')).toBe('(123) 456-7890');
  });

  it('should handle phone with spaces', () => {
    expect(formatPhoneNumber('123 456 7890')).toBe('(123) 456-7890');
  });

  it('should return "-" for null phone', () => {
    expect(formatPhoneNumber(null)).toBe('-');
  });

  it('should return "-" for undefined phone', () => {
    expect(formatPhoneNumber(undefined)).toBe('-');
  });

  it('should return "-" for empty string', () => {
    expect(formatPhoneNumber('')).toBe('-');
  });

  it('should return "-" for invalid length', () => {
    expect(formatPhoneNumber('123456')).toBe('-');
  });

  it('should return "-" for non-numeric characters only', () => {
    expect(formatPhoneNumber('abc-def-ghij')).toBe('-');
  });
});

describe('truncateText', () => {
  it('should truncate long text with ellipsis', () => {
    expect(truncateText('This is a long text', 12)).toBe('This is a...');
  });

  it('should not truncate short text', () => {
    expect(truncateText('Short', 10)).toBe('Short');
  });

  it('should return "-" for null text', () => {
    expect(truncateText(null)).toBe('-');
  });

  it('should return "-" for undefined text', () => {
    expect(truncateText(undefined)).toBe('-');
  });

  it('should support custom ellipsis', () => {
    expect(truncateText('This is a long text', 10, '…')).toBe('This is a…');
  });

  it('should use default length of 50', () => {
    const longText = 'a'.repeat(60);
    expect(truncateText(longText)).toBe('a'.repeat(47) + '...');
  });

  it('should handle exact length match', () => {
    expect(truncateText('Exactly ten', 11)).toBe('Exactly ten');
  });
});

describe('formatStatus', () => {
  it('should format "new" status', () => {
    expect(formatStatus('new')).toBe('New');
  });

  it('should format "in-progress" status', () => {
    expect(formatStatus('in-progress')).toBe('In Progress');
  });

  it('should format "in_progress" status', () => {
    expect(formatStatus('in_progress')).toBe('In Progress');
  });

  it('should format "completed" status', () => {
    expect(formatStatus('completed')).toBe('Completed');
  });

  it('should format "cancelled" status', () => {
    expect(formatStatus('cancelled')).toBe('Cancelled');
  });

  it('should format "active" status', () => {
    expect(formatStatus('active')).toBe('Active');
  });

  it('should be case-insensitive', () => {
    expect(formatStatus('NEW')).toBe('New');
    expect(formatStatus('In-Progress')).toBe('In Progress');
  });

  it('should return "-" for null status', () => {
    expect(formatStatus(null)).toBe('-');
  });

  it('should return original status if not in map', () => {
    expect(formatStatus('unknown')).toBe('unknown');
  });
});

describe('formatRole', () => {
  it('should format "admin" role', () => {
    expect(formatRole('admin')).toBe('Administrator');
  });

  it('should format "staff" role', () => {
    expect(formatRole('staff')).toBe('Staff');
  });

  it('should format "technician" role', () => {
    expect(formatRole('technician')).toBe('Technician');
  });

  it('should be case-insensitive', () => {
    expect(formatRole('ADMIN')).toBe('Administrator');
    expect(formatRole('Staff')).toBe('Staff');
  });

  it('should return "-" for null role', () => {
    expect(formatRole(null)).toBe('-');
  });

  it('should return original role if not in map', () => {
    expect(formatRole('custom')).toBe('custom');
  });
});

describe('formatEmptyValue', () => {
  it('should return "-" for empty string', () => {
    expect(formatEmptyValue('')).toBe('-');
  });

  it('should return "-" for null', () => {
    expect(formatEmptyValue(null)).toBe('-');
  });

  it('should return "-" for undefined', () => {
    expect(formatEmptyValue(undefined)).toBe('-');
  });

  it('should return "-" for whitespace string', () => {
    expect(formatEmptyValue('   ')).toBe('-');
  });

  it('should return original value if not empty', () => {
    expect(formatEmptyValue('text')).toBe('text');
  });

  it('should support custom empty display', () => {
    expect(formatEmptyValue('', 'N/A')).toBe('N/A');
    expect(formatEmptyValue(null, 'N/A')).toBe('N/A');
  });

  it('should convert non-string values to string', () => {
    expect(formatEmptyValue(123)).toBe('123');
    expect(formatEmptyValue(true)).toBe('true');
  });
});

describe('formatBoolean', () => {
  it('should format true as "Yes"', () => {
    expect(formatBoolean(true)).toBe('Yes');
  });

  it('should format false as "No"', () => {
    expect(formatBoolean(false)).toBe('No');
  });

  it('should return "-" for null', () => {
    expect(formatBoolean(null)).toBe('-');
  });

  it('should return "-" for undefined', () => {
    expect(formatBoolean(undefined)).toBe('-');
  });

  it('should support custom labels', () => {
    expect(formatBoolean(true, 'Active', 'Inactive')).toBe('Active');
    expect(formatBoolean(false, 'Active', 'Inactive')).toBe('Inactive');
  });
});

describe('formatNumber', () => {
  it('should format number with thousand separators', () => {
    expect(formatNumber(1234567)).toBe('1,234,567');
  });

  it('should format small numbers', () => {
    expect(formatNumber(123)).toBe('123');
  });

  it('should return "-" for null', () => {
    expect(formatNumber(null)).toBe('-');
  });

  it('should return "-" for undefined', () => {
    expect(formatNumber(undefined)).toBe('-');
  });

  it('should parse string numbers', () => {
    expect(formatNumber('1234567')).toBe('1,234,567');
  });

  it('should support decimal places', () => {
    expect(formatNumber(1234.567, 2)).toBe('1,234.57');
  });

  it('should handle zero decimal places', () => {
    expect(formatNumber(1234.567, 0)).toBe('1,235');
  });
});

describe('formatDateTime', () => {
  it('should format date and time together', () => {
    expect(formatDateTime('2024-01-15', '14:30:00')).toBe('01/15/2024 02:30 PM');
  });

  it('should return only date if time is not provided', () => {
    expect(formatDateTime('2024-01-15')).toBe('01/15/2024');
  });

  it('should return "-" if date is invalid', () => {
    expect(formatDateTime('invalid', '14:30:00')).toBe('-');
  });

  it('should return "-" if time is invalid', () => {
    expect(formatDateTime('2024-01-15', 'invalid')).toBe('-');
  });

  it('should support custom formats', () => {
    expect(formatDateTime('2024-01-15', '14:30:00', 'yyyy-MM-dd', 'HH:mm')).toBe('2024-01-15 14:30');
  });
});

describe('formatAddress', () => {
  it('should format complete address', () => {
    expect(formatAddress('123 Main St', 'New York', 'NY', '10001')).toBe('123 Main St, New York, NY, 10001');
  });

  it('should handle partial address', () => {
    expect(formatAddress('123 Main St', 'New York')).toBe('123 Main St, New York');
  });

  it('should skip null/empty parts', () => {
    expect(formatAddress('123 Main St', null, 'NY', '10001')).toBe('123 Main St, NY, 10001');
  });

  it('should return "-" for all empty parts', () => {
    expect(formatAddress(null, null, null, null)).toBe('-');
  });

  it('should handle whitespace', () => {
    expect(formatAddress('  123 Main St  ', '  New York  ')).toBe('123 Main St, New York');
  });
});

describe('formatInitials', () => {
  it('should format full name initials', () => {
    expect(formatInitials('John Doe')).toBe('JD');
  });

  it('should format single name', () => {
    expect(formatInitials('Jane')).toBe('J');
  });

  it('should handle multiple spaces', () => {
    expect(formatInitials('John   Doe')).toBe('JD');
  });

  it('should be case-insensitive', () => {
    expect(formatInitials('john doe')).toBe('JD');
  });

  it('should return "-" for null', () => {
    expect(formatInitials(null)).toBe('-');
  });

  it('should return "-" for undefined', () => {
    expect(formatInitials(undefined)).toBe('-');
  });

  it('should handle three-word names', () => {
    expect(formatInitials('John Michael Doe')).toBe('JM');
  });
});

describe('formatFileSize', () => {
  it('should format bytes', () => {
    expect(formatFileSize(512)).toBe('512.00 B');
  });

  it('should format kilobytes', () => {
    expect(formatFileSize(1024)).toBe('1.00 KB');
  });

  it('should format megabytes', () => {
    expect(formatFileSize(1048576)).toBe('1.00 MB');
  });

  it('should format gigabytes', () => {
    expect(formatFileSize(1073741824)).toBe('1.00 GB');
  });

  it('should format terabytes', () => {
    expect(formatFileSize(1099511627776)).toBe('1.00 TB');
  });

  it('should return "-" for null', () => {
    expect(formatFileSize(null)).toBe('-');
  });

  it('should return "-" for undefined', () => {
    expect(formatFileSize(undefined)).toBe('-');
  });

  it('should return "-" for zero', () => {
    expect(formatFileSize(0)).toBe('-');
  });

  it('should handle decimal sizes', () => {
    expect(formatFileSize(1536)).toBe('1.50 KB');
  });
});

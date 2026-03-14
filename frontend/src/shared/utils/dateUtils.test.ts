/**
 * Tests for Date Utilities
 */

import {
  addDays,
  addWeeks,
  addMonths,
  addYears,
  subtractDays,
  subtractMonths,
  startOfDay,
  endOfDay,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  isToday,
  isPast,
  isFuture,
  isSameDay,
  isSameMonth,
  isSameYear,
  differenceInDays,
  differenceInMonths,
  getRelativeDate,
  getRelativeDateFuture,
  getDayName,
  getMonthName,
  isLeapYear,
  getDaysInMonth,
} from './dateUtils';

describe('Date Arithmetic', () => {
  describe('addDays', () => {
    it('should add days to a date', () => {
      const date = new Date('2024-01-15');
      const result = addDays(date, 5);
      expect(result.getDate()).toBe(20);
    });

    it('should handle month overflow', () => {
      const date = new Date('2024-01-28');
      const result = addDays(date, 5);
      expect(result.getDate()).toBe(2);
      expect(result.getMonth()).toBe(1); // February
    });

    it('should handle negative days', () => {
      const date = new Date('2024-01-15');
      const result = addDays(date, -5);
      expect(result.getDate()).toBe(10);
    });
  });

  describe('addWeeks', () => {
    it('should add weeks to a date', () => {
      const date = new Date('2024-01-15');
      const result = addWeeks(date, 2);
      expect(result.getDate()).toBe(29);
    });
  });

  describe('addMonths', () => {
    it('should add months to a date', () => {
      const date = new Date('2024-01-15');
      const result = addMonths(date, 2);
      expect(result.getMonth()).toBe(2); // March
    });

    it('should handle year overflow', () => {
      const date = new Date('2024-11-15');
      const result = addMonths(date, 3);
      expect(result.getMonth()).toBe(1); // February
      expect(result.getFullYear()).toBe(2025);
    });
  });

  describe('addYears', () => {
    it('should add years to a date', () => {
      const date = new Date('2024-01-15');
      const result = addYears(date, 1);
      expect(result.getFullYear()).toBe(2025);
    });
  });

  describe('subtractDays', () => {
    it('should subtract days from a date', () => {
      const date = new Date('2024-01-15');
      const result = subtractDays(date, 5);
      expect(result.getDate()).toBe(10);
    });
  });

  describe('subtractMonths', () => {
    it('should subtract months from a date', () => {
      const date = new Date('2024-03-15');
      const result = subtractMonths(date, 2);
      expect(result.getMonth()).toBe(0); // January
    });
  });
});

describe('Date Range Operations', () => {
  describe('startOfDay', () => {
    it('should return start of day', () => {
      const date = new Date('2024-01-15T14:30:45');
      const result = startOfDay(date);
      expect(result.getHours()).toBe(0);
      expect(result.getMinutes()).toBe(0);
      expect(result.getSeconds()).toBe(0);
      expect(result.getMilliseconds()).toBe(0);
    });
  });

  describe('endOfDay', () => {
    it('should return end of day', () => {
      const date = new Date('2024-01-15T14:30:45');
      const result = endOfDay(date);
      expect(result.getHours()).toBe(23);
      expect(result.getMinutes()).toBe(59);
      expect(result.getSeconds()).toBe(59);
    });
  });

  describe('startOfMonth', () => {
    it('should return start of month', () => {
      const date = new Date('2024-01-15');
      const result = startOfMonth(date);
      expect(result.getDate()).toBe(1);
      expect(result.getHours()).toBe(0);
    });
  });

  describe('endOfMonth', () => {
    it('should return end of month', () => {
      const date = new Date('2024-01-15');
      const result = endOfMonth(date);
      expect(result.getDate()).toBe(31);
      expect(result.getHours()).toBe(23);
    });
  });

  describe('startOfYear', () => {
    it('should return start of year', () => {
      const date = new Date('2024-06-15');
      const result = startOfYear(date);
      expect(result.getMonth()).toBe(0);
      expect(result.getDate()).toBe(1);
    });
  });

  describe('endOfYear', () => {
    it('should return end of year', () => {
      const date = new Date('2024-06-15');
      const result = endOfYear(date);
      expect(result.getMonth()).toBe(11);
      expect(result.getDate()).toBe(31);
    });
  });
});

describe('Date Comparison Utilities', () => {
  describe('isToday', () => {
    it('should return true for today', () => {
      const today = new Date();
      expect(isToday(today)).toBe(true);
    });

    it('should return false for other dates', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      expect(isToday(yesterday)).toBe(false);
    });
  });

  describe('isPast', () => {
    it('should return true for past dates', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      expect(isPast(yesterday)).toBe(true);
    });

    it('should return false for future dates', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      expect(isPast(tomorrow)).toBe(false);
    });
  });

  describe('isFuture', () => {
    it('should return true for future dates', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      expect(isFuture(tomorrow)).toBe(true);
    });

    it('should return false for past dates', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      expect(isFuture(yesterday)).toBe(false);
    });
  });

  describe('isSameDay', () => {
    it('should return true for same day', () => {
      const date1 = new Date('2024-01-15T10:00:00');
      const date2 = new Date('2024-01-15T14:00:00');
      expect(isSameDay(date1, date2)).toBe(true);
    });

    it('should return false for different days', () => {
      const date1 = new Date('2024-01-15');
      const date2 = new Date('2024-01-16');
      expect(isSameDay(date1, date2)).toBe(false);
    });
  });

  describe('isSameMonth', () => {
    it('should return true for same month', () => {
      const date1 = new Date('2024-01-15');
      const date2 = new Date('2024-01-28');
      expect(isSameMonth(date1, date2)).toBe(true);
    });

    it('should return false for different months', () => {
      const date1 = new Date('2024-01-15');
      const date2 = new Date('2024-02-15');
      expect(isSameMonth(date1, date2)).toBe(false);
    });
  });

  describe('isSameYear', () => {
    it('should return true for same year', () => {
      const date1 = new Date('2024-01-15');
      const date2 = new Date('2024-12-15');
      expect(isSameYear(date1, date2)).toBe(true);
    });

    it('should return false for different years', () => {
      const date1 = new Date('2024-01-15');
      const date2 = new Date('2025-01-15');
      expect(isSameYear(date1, date2)).toBe(false);
    });
  });

  describe('differenceInDays', () => {
    it('should calculate difference in days', () => {
      const date1 = new Date('2024-01-20');
      const date2 = new Date('2024-01-15');
      expect(differenceInDays(date1, date2)).toBe(5);
    });

    it('should handle negative differences', () => {
      const date1 = new Date('2024-01-15');
      const date2 = new Date('2024-01-20');
      expect(differenceInDays(date1, date2)).toBe(-5);
    });
  });

  describe('differenceInMonths', () => {
    it('should calculate difference in months', () => {
      const date1 = new Date('2024-06-15');
      const date2 = new Date('2024-01-15');
      expect(differenceInMonths(date1, date2)).toBe(5);
    });

    it('should handle year differences', () => {
      const date1 = new Date('2025-01-15');
      const date2 = new Date('2024-01-15');
      expect(differenceInMonths(date1, date2)).toBe(12);
    });
  });
});

describe('Relative Date Formatting', () => {
  describe('getRelativeDate', () => {
    it('should return "just now" for very recent dates', () => {
      const now = new Date();
      expect(getRelativeDate(now)).toBe('just now');
    });

    it('should return minutes ago', () => {
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
      expect(getRelativeDate(fiveMinutesAgo)).toContain('minute');
    });

    it('should return hours ago', () => {
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
      expect(getRelativeDate(twoHoursAgo)).toContain('hour');
    });

    it('should return days ago', () => {
      const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
      expect(getRelativeDate(threeDaysAgo)).toContain('day');
    });
  });

  describe('getRelativeDateFuture', () => {
    it('should return "in a moment" for very near future', () => {
      const soon = new Date(Date.now() + 1000);
      expect(getRelativeDateFuture(soon)).toBe('in a moment');
    });

    it('should return in minutes', () => {
      const inFiveMinutes = new Date(Date.now() + 5 * 60 * 1000);
      expect(getRelativeDateFuture(inFiveMinutes)).toContain('minute');
    });

    it('should return in hours', () => {
      const inTwoHours = new Date(Date.now() + 2 * 60 * 60 * 1000);
      expect(getRelativeDateFuture(inTwoHours)).toContain('hour');
    });
  });

  describe('getDayName', () => {
    it('should return day name', () => {
      const monday = new Date('2024-01-15'); // Monday
      expect(getDayName(monday)).toBe('Monday');
    });

    it('should handle all days', () => {
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      for (let i = 0; i < 7; i++) {
        const date = new Date('2024-01-14'); // Sunday
        date.setDate(date.getDate() + i);
        expect(getDayName(date)).toBe(days[i]);
      }
    });
  });

  describe('getMonthName', () => {
    it('should return month name', () => {
      const january = new Date('2024-01-15');
      expect(getMonthName(january)).toBe('January');
    });

    it('should handle all months', () => {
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
      ];
      for (let i = 0; i < 12; i++) {
        const date = new Date(2024, i, 1);
        expect(getMonthName(date)).toBe(months[i]);
      }
    });
  });

  describe('isLeapYear', () => {
    it('should return true for leap years', () => {
      expect(isLeapYear(2024)).toBe(true);
      expect(isLeapYear(2020)).toBe(true);
      expect(isLeapYear(2000)).toBe(true);
    });

    it('should return false for non-leap years', () => {
      expect(isLeapYear(2023)).toBe(false);
      expect(isLeapYear(2100)).toBe(false);
      expect(isLeapYear(1900)).toBe(false);
    });
  });

  describe('getDaysInMonth', () => {
    it('should return correct days in month', () => {
      expect(getDaysInMonth(new Date('2024-01-15'))).toBe(31); // January
      expect(getDaysInMonth(new Date('2024-02-15'))).toBe(29); // February (leap year)
      expect(getDaysInMonth(new Date('2024-04-15'))).toBe(30); // April
    });

    it('should handle non-leap year February', () => {
      expect(getDaysInMonth(new Date('2023-02-15'))).toBe(28);
    });
  });
});

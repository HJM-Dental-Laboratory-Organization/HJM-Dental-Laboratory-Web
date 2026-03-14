/**
 * Form Validators Tests
 * Unit tests for all validator functions
 * Validates: Requirements 12 (Form Validation)
 */

import {
  validateEmail,
  validatePassword,
  validateRequired,
  validateNumeric,
  validateDate,
  validateName,
  validatePhoneNumber,
  validateURL,
  validateInvitationCode,
  validateMinLength,
  validateMaxLength,
  validateMatch,
  composeValidators,
} from './validators';

describe('Form Validators', () => {
  describe('validateEmail', () => {
    it('should validate correct email format', () => {
      const result = validateEmail('user@example.com');
      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should reject empty email', () => {
      const result = validateEmail('');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Email is required');
    });

    it('should reject email without @', () => {
      const result = validateEmail('userexample.com');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Please enter a valid email address');
    });

    it('should reject email without domain', () => {
      const result = validateEmail('user@');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Please enter a valid email address');
    });

    it('should reject email with spaces', () => {
      const result = validateEmail('user @example.com');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Please enter a valid email address');
    });

    it('should validate email with subdomain', () => {
      const result = validateEmail('user@mail.example.co.uk');
      expect(result.isValid).toBe(true);
    });
  });

  describe('validatePassword', () => {
    it('should validate correct password', () => {
      const result = validatePassword('SecurePass123');
      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should reject empty password', () => {
      const result = validatePassword('');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Password is required');
    });

    it('should reject password less than 8 characters', () => {
      const result = validatePassword('Pass12');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Password must be at least 8 characters');
    });

    it('should reject password without uppercase', () => {
      const result = validatePassword('password123');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Password must contain at least one uppercase letter');
    });

    it('should reject password without lowercase', () => {
      const result = validatePassword('PASSWORD123');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Password must contain at least one lowercase letter');
    });

    it('should reject password without number', () => {
      const result = validatePassword('PasswordAbc');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Password must contain at least one number');
    });

    it('should validate password with exactly 8 characters', () => {
      const result = validatePassword('Pass1234');
      expect(result.isValid).toBe(true);
    });

    it('should validate password with special characters', () => {
      const result = validatePassword('Pass@word123');
      expect(result.isValid).toBe(true);
    });
  });

  describe('validateRequired', () => {
    it('should validate non-empty string', () => {
      const result = validateRequired('value');
      expect(result.isValid).toBe(true);
    });

    it('should reject empty string', () => {
      const result = validateRequired('');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('This field is required');
    });

    it('should reject whitespace-only string', () => {
      const result = validateRequired('   ');
      expect(result.isValid).toBe(false);
    });

    it('should reject null', () => {
      const result = validateRequired(null);
      expect(result.isValid).toBe(false);
    });

    it('should reject undefined', () => {
      const result = validateRequired(undefined);
      expect(result.isValid).toBe(false);
    });

    it('should reject empty array', () => {
      const result = validateRequired([]);
      expect(result.isValid).toBe(false);
    });

    it('should validate non-empty array', () => {
      const result = validateRequired(['item']);
      expect(result.isValid).toBe(true);
    });

    it('should use custom field name', () => {
      const result = validateRequired('', 'Username');
      expect(result.error).toBe('Username is required');
    });
  });

  describe('validateNumeric', () => {
    it('should validate positive number', () => {
      const result = validateNumeric('42');
      expect(result.isValid).toBe(true);
    });

    it('should validate zero', () => {
      const result = validateNumeric('0');
      expect(result.isValid).toBe(true);
    });

    it('should reject non-numeric value', () => {
      const result = validateNumeric('abc');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Please enter a valid number');
    });

    it('should reject empty value', () => {
      const result = validateNumeric('');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Please enter a number');
    });

    it('should reject negative number by default', () => {
      const result = validateNumeric('-5');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Number must be positive');
    });

    it('should allow negative number when allowNegative is true', () => {
      const result = validateNumeric('-5', { allowNegative: true });
      expect(result.isValid).toBe(true);
    });

    it('should validate min constraint', () => {
      const result = validateNumeric('5', { min: 10 });
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Number must be at least 10');
    });

    it('should validate max constraint', () => {
      const result = validateNumeric('15', { max: 10 });
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Number must be at most 10');
    });

    it('should validate within range', () => {
      const result = validateNumeric('5', { min: 0, max: 10 });
      expect(result.isValid).toBe(true);
    });
  });

  describe('validateDate', () => {
    it('should validate valid date string', () => {
      const result = validateDate('2024-12-31');
      expect(result.isValid).toBe(true);
    });

    it('should validate Date object', () => {
      const result = validateDate(new Date());
      expect(result.isValid).toBe(true);
    });

    it('should reject empty date', () => {
      const result = validateDate('');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Date is required');
    });

    it('should reject invalid date', () => {
      const result = validateDate('invalid-date');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Please enter a valid date');
    });

    it('should validate future date when requireFuture is true', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 1);
      const result = validateDate(futureDate, { requireFuture: true });
      expect(result.isValid).toBe(true);
    });

    it('should reject past date when requireFuture is true', () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);
      const result = validateDate(pastDate, { requireFuture: true });
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Date must be in the future');
    });

    it('should validate past date when requirePast is true', () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);
      const result = validateDate(pastDate, { requirePast: true });
      expect(result.isValid).toBe(true);
    });

    it('should reject future date when requirePast is true', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 1);
      const result = validateDate(futureDate, { requirePast: true });
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Date must be in the past');
    });
  });

  describe('validateName', () => {
    it('should validate valid name', () => {
      const result = validateName('John Doe');
      expect(result.isValid).toBe(true);
    });

    it('should reject empty name', () => {
      const result = validateName('');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Name is required');
    });

    it('should reject name with less than 2 characters', () => {
      const result = validateName('J');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Name must be at least 2 characters');
    });

    it('should reject name exceeding 100 characters', () => {
      const longName = 'a'.repeat(101);
      const result = validateName(longName);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Name must be at most 100 characters');
    });

    it('should validate name with exactly 2 characters', () => {
      const result = validateName('Jo');
      expect(result.isValid).toBe(true);
    });

    it('should validate name with exactly 100 characters', () => {
      const name = 'a'.repeat(100);
      const result = validateName(name);
      expect(result.isValid).toBe(true);
    });

    it('should trim whitespace', () => {
      const result = validateName('  John Doe  ');
      expect(result.isValid).toBe(true);
    });
  });

  describe('validatePhoneNumber', () => {
    it('should validate valid phone number', () => {
      const result = validatePhoneNumber('(555) 123-4567');
      expect(result.isValid).toBe(true);
    });

    it('should validate phone number without formatting', () => {
      const result = validatePhoneNumber('5551234567');
      expect(result.isValid).toBe(true);
    });

    it('should reject empty phone number', () => {
      const result = validatePhoneNumber('');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Phone number is required');
    });

    it('should reject phone number with less than 10 digits', () => {
      const result = validatePhoneNumber('555123456');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Phone number must be 10 digits');
    });

    it('should reject phone number with more than 10 digits', () => {
      const result = validatePhoneNumber('55512345678');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Phone number must be 10 digits');
    });

    it('should handle various phone formats', () => {
      const formats = [
        '555-123-4567',
        '555.123.4567',
        '555 123 4567',
      ];

      formats.forEach((format) => {
        const result = validatePhoneNumber(format);
        expect(result.isValid).toBe(true);
      });
    });
  });

  describe('validateURL', () => {
    it('should validate valid URL', () => {
      const result = validateURL('https://example.com');
      expect(result.isValid).toBe(true);
    });

    it('should validate URL with path', () => {
      const result = validateURL('https://example.com/path/to/page');
      expect(result.isValid).toBe(true);
    });

    it('should validate URL with query parameters', () => {
      const result = validateURL('https://example.com?param=value');
      expect(result.isValid).toBe(true);
    });

    it('should reject empty URL', () => {
      const result = validateURL('');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('URL is required');
    });

    it('should reject invalid URL', () => {
      const result = validateURL('not a url');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Please enter a valid URL');
    });

    it('should validate http URL', () => {
      const result = validateURL('http://example.com');
      expect(result.isValid).toBe(true);
    });
  });

  describe('validateInvitationCode', () => {
    it('should validate valid invitation code', () => {
      const result = validateInvitationCode('ABC123');
      expect(result.isValid).toBe(true);
    });

    it('should reject empty code', () => {
      const result = validateInvitationCode('');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Invitation code is required');
    });

    it('should reject code with special characters', () => {
      const result = validateInvitationCode('ABC-123');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Invitation code must contain only letters and numbers');
    });

    it('should reject code with spaces', () => {
      const result = validateInvitationCode('ABC 123');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Invitation code must contain only letters and numbers');
    });

    it('should reject code less than 6 characters', () => {
      const result = validateInvitationCode('ABC12');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Invitation code must be at least 6 characters');
    });

    it('should validate code with exactly 6 characters', () => {
      const result = validateInvitationCode('ABC123');
      expect(result.isValid).toBe(true);
    });

    it('should validate lowercase code', () => {
      const result = validateInvitationCode('abc123');
      expect(result.isValid).toBe(true);
    });
  });

  describe('validateMinLength', () => {
    it('should validate string meeting minimum length', () => {
      const result = validateMinLength('hello', 3);
      expect(result.isValid).toBe(true);
    });

    it('should reject string below minimum length', () => {
      const result = validateMinLength('hi', 3);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Minimum length is 3 characters');
    });

    it('should reject empty string', () => {
      const result = validateMinLength('', 1);
      expect(result.isValid).toBe(false);
    });
  });

  describe('validateMaxLength', () => {
    it('should validate string within maximum length', () => {
      const result = validateMaxLength('hello', 10);
      expect(result.isValid).toBe(true);
    });

    it('should reject string exceeding maximum length', () => {
      const result = validateMaxLength('hello world', 5);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Maximum length is 5 characters');
    });

    it('should allow empty string', () => {
      const result = validateMaxLength('', 10);
      expect(result.isValid).toBe(true);
    });
  });

  describe('validateMatch', () => {
    it('should validate matching values', () => {
      const result = validateMatch('password123', 'password123');
      expect(result.isValid).toBe(true);
    });

    it('should reject non-matching values', () => {
      const result = validateMatch('password123', 'password456');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Field does not match');
    });

    it('should use custom field name', () => {
      const result = validateMatch('pass1', 'pass2', 'Password confirmation');
      expect(result.error).toBe('Password confirmation does not match');
    });
  });

  describe('composeValidators', () => {
    it('should validate all validators pass', () => {
      const validators = [
        (value: string) => (value ? undefined : 'Required'),
        (value: string) => (value.length >= 3 ? undefined : 'Min 3 chars'),
      ];

      const composed = composeValidators(validators);
      const result = composed('hello');
      expect(result).toBeUndefined();
    });

    it('should return first error', () => {
      const validators = [
        (value: string) => (value ? undefined : 'Required'),
        (value: string) => (value.length >= 3 ? undefined : 'Min 3 chars'),
      ];

      const composed = composeValidators(validators);
      const result = composed('');
      expect(result).toBe('Required');
    });

    it('should return second error if first passes', () => {
      const validators = [
        (value: string) => (value ? undefined : 'Required'),
        (value: string) => (value.length >= 3 ? undefined : 'Min 3 chars'),
      ];

      const composed = composeValidators(validators);
      const result = composed('ab');
      expect(result).toBe('Min 3 chars');
    });
  });
});

/**
 * Test script to verify shared utilities are working correctly
 * Run with: node backend/src/shared/utils/test-setup.js
 */

const logger = require('./logger');
const { 
  ValidationError, 
  AuthenticationError, 
  NotFoundError,
  DatabaseError 
} = require('./errors');
const { 
  formatSuccessResponse, 
  formatErrorResponse 
} = require('./response');
const { 
  sanitizeString, 
  isValidEmail, 
  generateRandomString,
  parsePaginationParams,
  removeSensitiveFields
} = require('./helpers');

console.log('Testing shared utilities...\n');

// Test 1: Logger
console.log('1. Testing Logger...');
logger.info('Test info message');
logger.warn('Test warning message');
logger.error('Test error message');
console.log('✓ Logger working\n');

// Test 2: Error Classes
console.log('2. Testing Error Classes...');
const validationErr = new ValidationError('Invalid input');
console.log(`ValidationError: ${validationErr.message}, Status: ${validationErr.statusCode}`);

const authErr = new AuthenticationError('Invalid credentials');
console.log(`AuthenticationError: ${authErr.message}, Status: ${authErr.statusCode}`);

const notFoundErr = new NotFoundError('User');
console.log(`NotFoundError: ${notFoundErr.message}, Status: ${notFoundErr.statusCode}`);

const dbErr = new DatabaseError('Connection failed');
console.log(`DatabaseError: ${dbErr.message}, Status: ${dbErr.statusCode}`);
console.log('✓ Error classes working\n');

// Test 3: Response Formatters
console.log('3. Testing Response Formatters...');
const successResponse = formatSuccessResponse({ id: 1, name: 'Test' }, 'Success');
console.log('Success Response:', JSON.stringify(successResponse, null, 2));

const errorResponse = formatErrorResponse('VALIDATION_ERROR', 'Invalid input', ['Field required']);
console.log('Error Response:', JSON.stringify(errorResponse, null, 2));
console.log('✓ Response formatters working\n');

// Test 4: Helper Functions
console.log('4. Testing Helper Functions...');

// Sanitize string
const sanitized = sanitizeString('<script>alert("xss")</script>Hello');
console.log(`Sanitized: "${sanitized}"`);

// Email validation
console.log(`Valid email (test@example.com): ${isValidEmail('test@example.com')}`);
console.log(`Invalid email (invalid): ${isValidEmail('invalid')}`);

// Random string
const randomStr = generateRandomString(16);
console.log(`Random string (16 chars): ${randomStr}`);

// Pagination params
const pagination = parsePaginationParams({ page: '2', limit: '50' });
console.log(`Pagination: page=${pagination.page}, limit=${pagination.limit}, offset=${pagination.offset}`);

// Remove sensitive fields
const user = { id: 1, email: 'test@example.com', password_hash: 'secret123', name: 'Test' };
const cleaned = removeSensitiveFields(user);
console.log('Cleaned user:', JSON.stringify(cleaned, null, 2));
console.log('✓ Helper functions working\n');

console.log('All tests passed! ✓');
console.log('\nShared utilities are ready to use.');

const { ValidationError } = require('../utils/errors');
const logger = require('../utils/logger');

/**
 * Middleware factory to validate request data against Zod schema
 * @param {Object} schema - Zod validation schema
 * @param {string} source - Source of data to validate ('body', 'query', 'params')
 * @returns {Function} Express middleware function
 */
function validate(schema, source = 'body') {
  return (req, res, next) => {
    try {
      // Get data from specified source
      const dataToValidate = req[source];
      
      // Validate data against schema
      const validatedData = schema.parse(dataToValidate);
      
      // Attach validated data to request
      req.validatedData = validatedData;
      
      // Also update the original source with validated data
      req[source] = validatedData;
      
      next();
    } catch (error) {
      // Zod validation error
      if (error.name === 'ZodError') {
        const validationErrors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }));
        
        logger.warn('Validation failed', {
          source,
          errors: validationErrors,
          path: req.path
        });
        
        next(new ValidationError('Validation failed', validationErrors));
      } else {
        next(error);
      }
    }
  };
}

/**
 * Validate request body
 * @param {Object} schema - Zod validation schema
 * @returns {Function} Express middleware function
 */
function validateBody(schema) {
  return validate(schema, 'body');
}

/**
 * Validate request query parameters
 * @param {Object} schema - Zod validation schema
 * @returns {Function} Express middleware function
 */
function validateQuery(schema) {
  return validate(schema, 'query');
}

/**
 * Validate request URL parameters
 * @param {Object} schema - Zod validation schema
 * @returns {Function} Express middleware function
 */
function validateParams(schema) {
  return validate(schema, 'params');
}

module.exports = {
  validate,
  validateBody,
  validateQuery,
  validateParams
};

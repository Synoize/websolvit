import AppError from '../utils/AppError.js';

/**
 * Validation middleware using Zod
 * @param {Object} schema - Zod schema to validate against
 * @returns {Function} - Express middleware
 */
const validate = (schema) => {
  return (req, res, next) => {
    try {
      // For backward compatibility, check if schema is a direct Zod schema
      // (used by auth routes) or an object with body/params/query (used by page routes)
      
      if (schema.safeParse) {
        // Direct Zod schema (like in auth routes)
        const result = schema.safeParse(req.body);
        
        if (!result.success) {
          const errorMessages = result.error.issues.map(issue => ({
            field: issue.path.join('.'),
            message: issue.message,
          }));
          
          return next(new AppError(
            `Validation failed: ${errorMessages.map(e => e.message).join(', ')}`,
            400
          ));
        }
        
        req.validatedBody = result.data;
        req.body = result.data; // For backward compatibility
      } else if (typeof schema === 'object') {
        // Object with body/params/query (like in page routes)
        
        // Validate query parameters
        if (schema.query) {
          // Convert numeric strings to numbers for pagination
          const processedQuery = { ...req.query };
          if (processedQuery.page && typeof processedQuery.page === 'string') {
            processedQuery.page = parseInt(processedQuery.page, 10);
          }
          if (processedQuery.limit && typeof processedQuery.limit === 'string') {
            processedQuery.limit = parseInt(processedQuery.limit, 10);
          }
          
          const queryResult = schema.query.safeParse(processedQuery);
          if (!queryResult.success) {
            const errorMessages = queryResult.error.issues.map(issue => ({
              field: issue.path.join('.'),
              message: issue.message,
            }));
            
            return next(new AppError(
              `Query validation failed: ${errorMessages.map(e => e.message).join(', ')}`,
              400
            ));
          }
          req.validatedQuery = queryResult.data;
        }

        // Validate URL parameters
        if (schema.params) {
          const paramsResult = schema.params.safeParse(req.params);
          if (!paramsResult.success) {
            const errorMessages = paramsResult.error.issues.map(issue => ({
              field: issue.path.join('.'),
              message: issue.message,
            }));
            
            return next(new AppError(
              `Parameter validation failed: ${errorMessages.map(e => e.message).join(', ')}`,
              400
            ));
          }
          req.validatedParams = paramsResult.data;
        }

        // Validate request body
        if (schema.body) {
          const bodyResult = schema.body.safeParse(req.body);
          if (!bodyResult.success) {
            const errorMessages = bodyResult.error.issues.map(issue => ({
              field: issue.path.join('.'),
              message: issue.message,
            }));
            
            return next(new AppError(
              `Body validation failed: ${errorMessages.map(e => e.message).join(', ')}`,
              400
            ));
          }
          req.validatedBody = bodyResult.data;
          req.body = bodyResult.data; // For backward compatibility
        }
      }

      next();
    } catch (error) {
      next(new AppError('Validation failed', 400));
    }
  };
};

export default validate;

// Validates req.body / req.query / req.params against a Joi schema.
const AppError = require('../utils/AppError');

module.exports = (schema, source = 'body') => (req, res, next) => {
  const { value, error } = schema.validate(req[source], {
    abortEarly: false, // report all problems, not just the first
    stripUnknown: true, // silently drop unexpected fields (e.g. a fake "role")
  });
  if (error) {
    const details = error.details.map((d) => ({ field: d.path.join('.'), message: d.message }));
    return next(new AppError(422, 'VALIDATION_ERROR', 'Request validation failed', details));
  }
  // Express 5 makes req.query read-only, so we redefine the property with the cleaned values
  Object.defineProperty(req, source, { value, writable: true, configurable: true });
  next();
};

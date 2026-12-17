// Allows the request only if the logged-in user has one of the given roles.
const AppError = require('../utils/AppError');

module.exports = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return next(new AppError(403, 'FORBIDDEN', 'You do not have permission to do this'));
  }
  next();
};

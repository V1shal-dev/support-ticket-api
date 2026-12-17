// Checks the "Authorization: Bearer <token>" header and attaches the user to req.
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/user.model');
const AppError = require('../utils/AppError');

module.exports = (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Authentication token is missing'));
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] }); // only accept HS256
  } catch (err) {
    // The app can use TOKEN_EXPIRED to know it should ask the user to log in again
    const code = err.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN';
    return next(new AppError(401, code, 'Token is expired or invalid'));
  }

  // Load the user from the DB so deleted users cannot use an old token
  const user = User.findById(payload.sub);
  if (!user) return next(new AppError(401, 'INVALID_TOKEN', 'User no longer exists'));

  req.user = user;
  next();
};

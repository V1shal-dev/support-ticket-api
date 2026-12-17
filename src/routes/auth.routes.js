const router = require('express').Router();
const { rateLimit } = require('express-rate-limit');
const env = require('../config/env');
const validate = require('../middlewares/validate');
const schemas = require('../validators/schemas');
const { register, login } = require('../controllers/auth.controller');

// Basic brute-force protection: 20 attempts per 15 minutes per IP (off during tests)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  skip: () => env.isTest,
  handler: (req, res) =>
    res.status(429).json({
      success: false,
      error: { code: 'TOO_MANY_REQUESTS', message: 'Too many attempts, try again later' },
    }),
});

router.post('/register', authLimiter, validate(schemas.register), register);
router.post('/login', authLimiter, validate(schemas.login), login);

module.exports = router;

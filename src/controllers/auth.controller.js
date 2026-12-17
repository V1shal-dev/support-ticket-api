const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/user.model');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// POST /auth/register - role is always "user"; the request body can never set it
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (User.findAuthRecordByEmail(email)) {
    throw new AppError(409, 'EMAIL_ALREADY_EXISTS', 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, env.bcryptRounds);

  let user;
  try {
    user = User.create({ name, email, passwordHash, role: 'user' });
  } catch (err) {
    // Two simultaneous requests can both pass the check above; the UNIQUE column stops the second one
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      throw new AppError(409, 'EMAIL_ALREADY_EXISTS', 'An account with this email already exists');
    }
    throw err;
  }

  res.status(201).json({ success: true, data: { user } });
});

// POST /auth/login - returns a JWT access token
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const record = User.findAuthRecordByEmail(email);

  // Same message for "no such user" and "wrong password" so attackers learn nothing
  const passwordOk = record && (await bcrypt.compare(password, record.password_hash));
  if (!passwordOk) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect');
  }

  const accessToken = jwt.sign({ role: record.role }, env.jwtSecret, {
    algorithm: 'HS256', // fixed signing algorithm
    subject: String(record.id), // "sub" claim = user id
    expiresIn: env.jwtExpiresIn,
  });

  res.json({
    success: true,
    data: {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: env.jwtExpiresIn,
      user: User.toPublic(record),
    },
  });
});

module.exports = { register, login };

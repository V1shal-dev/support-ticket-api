// Loads environment variables once and exports them as one config object.
require('dotenv').config({ quiet: true });

const isTest = process.env.NODE_ENV === 'test';

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isTest,
  port: Number(process.env.PORT) || 3000,
  // Tests use an in-memory database so they never touch real data
  dbPath: isTest ? ':memory:' : process.env.DB_PATH || './data/app.db',
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: Number(process.env.JWT_EXPIRES_IN) || 3600, // seconds
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS) || 10,
};

// Fail fast: the app must never run without a JWT secret
if (!env.jwtSecret) {
  throw new Error('JWT_SECRET is missing. Copy .env.example to .env and set it.');
}

module.exports = env;

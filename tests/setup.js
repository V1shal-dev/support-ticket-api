// Runs before tests: sets safe test-only environment values.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_secret_for_jest_only';
process.env.BCRYPT_ROUNDS = '4'; // low rounds = faster tests

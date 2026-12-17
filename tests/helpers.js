// Small helpers shared by the test files.
const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../src/app');
const runMigrations = require('../src/db/migrate');
const User = require('../src/models/user.model');

runMigrations(); // creates tables in the in-memory test database

const PASSWORD = 'Password@123';
let counter = 0;

// Registers a normal user through the real API and returns { user, token }
async function createUserAndLogin() {
  counter += 1;
  const email = `user${counter}@test.com`;
  await request(app).post('/api/v1/auth/register').send({ name: 'Test User', email, password: PASSWORD });
  const res = await request(app).post('/api/v1/auth/login').send({ email, password: PASSWORD });
  return { user: res.body.data.user, token: res.body.data.accessToken };
}

// Admins cannot register through the API, so insert one directly in the DB
async function createAdminAndLogin() {
  counter += 1;
  const email = `admin${counter}@test.com`;
  const passwordHash = await bcrypt.hash(PASSWORD, 4);
  User.create({ name: 'Test Admin', email, passwordHash, role: 'admin' });
  const res = await request(app).post('/api/v1/auth/login').send({ email, password: PASSWORD });
  return { user: res.body.data.user, token: res.body.data.accessToken };
}

const bearer = (token) => ({ Authorization: `Bearer ${token}` });

module.exports = { app, request, PASSWORD, createUserAndLogin, createAdminAndLogin, bearer };

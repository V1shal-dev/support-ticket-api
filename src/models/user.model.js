// All database queries for users. Every query uses "?" placeholders (no SQL injection).
const db = require('../db/database');

// Convert a DB row to the safe object sent to clients (no password hash)
const toPublic = (row) =>
  row && { id: row.id, name: row.name, email: row.email, role: row.role, createdAt: row.created_at };

function create({ name, email, passwordHash, role = 'user' }) {
  const info = db
    .prepare('INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(name, email, passwordHash, role, new Date().toISOString());
  return findById(info.lastInsertRowid);
}

function findById(id) {
  return toPublic(db.prepare('SELECT * FROM users WHERE id = ?').get(id));
}

// Returns the raw row including password_hash. Used only for login checks.
function findAuthRecordByEmail(email) {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
}

module.exports = { create, findById, findAuthRecordByEmail, toPublic };

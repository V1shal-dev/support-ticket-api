// All database queries for tickets.
const db = require('../db/database');

// Convert a DB row to the JSON shape used by the API (camelCase for Flutter/Dart)
const toTicket = (row) =>
  row && {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    description: row.description,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

function create({ userId, title, description }) {
  const now = new Date().toISOString();
  const info = db
    .prepare('INSERT INTO tickets (user_id, title, description, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(userId, title, description, 'OPEN', now, now);
  return findById(info.lastInsertRowid);
}

function findById(id) {
  return toTicket(db.prepare('SELECT * FROM tickets WHERE id = ?').get(id));
}

// userId = null means "all tickets" (admin). status is an optional filter.
function list({ userId, status, limit, offset }) {
  const conditions = [];
  const params = [];
  // Only fixed SQL text is added here; user values always go through params
  if (userId) {
    conditions.push('user_id = ?');
    params.push(userId);
  }
  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const total = db.prepare(`SELECT COUNT(*) AS count FROM tickets ${where}`).get(...params).count;
  const rows = db
    .prepare(`SELECT * FROM tickets ${where} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`)
    .all(...params, limit, offset);

  return { items: rows.map(toTicket), total };
}

function updateStatus(id, status) {
  db.prepare('UPDATE tickets SET status = ?, updated_at = ? WHERE id = ?').run(status, new Date().toISOString(), id);
  return findById(id);
}

module.exports = { create, findById, list, updateStatus };

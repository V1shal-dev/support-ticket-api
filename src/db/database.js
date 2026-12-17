// Creates the single SQLite connection used by the whole app.
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const env = require('../config/env');

// Create the data folder if the DB is a file (not in-memory)
if (env.dbPath !== ':memory:') {
  fs.mkdirSync(path.dirname(path.resolve(env.dbPath)), { recursive: true });
}

const db = new Database(env.dbPath);
db.pragma('foreign_keys = ON'); // SQLite needs this to enforce foreign keys

module.exports = db;

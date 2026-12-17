// Applies schema.sql to the database. Run with: npm run migrate
const fs = require('fs');
const path = require('path');
const db = require('./database');

function runMigrations() {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  db.exec(sql);
}

module.exports = runMigrations;

// Runs only when executed directly from the command line
if (require.main === module) {
  runMigrations();
  console.log('Migration complete.');
}

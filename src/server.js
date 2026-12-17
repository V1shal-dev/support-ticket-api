// Entry point: prepares the database and starts listening.
const env = require('./config/env');
const runMigrations = require('./db/migrate');
const app = require('./app');

runMigrations(); // make sure tables exist

app.listen(env.port, () => {
  console.log(`Server running on http://localhost:${env.port} (${env.nodeEnv})`);
});

// Inserts a test admin, two normal users and sample tickets. Run with: npm run seed
const bcrypt = require('bcryptjs');
const env = require('../config/env');
const runMigrations = require('./migrate');
const User = require('../models/user.model');
const Ticket = require('../models/ticket.model');

async function seed() {
  runMigrations();

  const people = [
    {
      name: process.env.ADMIN_NAME || 'Super Admin',
      email: (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase(),
      password: process.env.ADMIN_PASSWORD || 'Admin@12345',
      role: 'admin',
    },
    { name: 'Alice User', email: 'alice@example.com', password: 'Password@123', role: 'user' },
    { name: 'Bob User', email: 'bob@example.com', password: 'Password@123', role: 'user' },
  ];

  for (const p of people) {
    // Skip if the user already exists, so seeding can be repeated safely
    if (User.findAuthRecordByEmail(p.email)) continue;
    const passwordHash = await bcrypt.hash(p.password, env.bcryptRounds);
    const user = User.create({ name: p.name, email: p.email, passwordHash, role: p.role });
    if (p.role === 'user') {
      Ticket.create({
        userId: user.id,
        title: `Login problem for ${p.name}`,
        description: 'I cannot log in to the mobile app since the last update.',
      });
    }
  }
  console.log('Seed complete. Admin:', people[0].email);
}

module.exports = seed;

if (require.main === module) {
  seed().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

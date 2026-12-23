const fs = require('fs');
const path = require('path');
const pool = require('../config/db');
const { seedAdmin } = require('./seedAdmin');

async function initDb() {
  const read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');
  const { rows } = await pool.query("SELECT to_regclass('public.users') AS t");
  // Initialize a new database before applying incremental changes.
  if (!rows[0].t) await pool.query(read('../../schema.sql'));
  await pool.query(read('migrate.sql'));
  await seedAdmin();
}

module.exports = { initDb };

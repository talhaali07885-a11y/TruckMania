const { Pool } = require('pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL?.trim();
if (process.env.RENDER && !connectionString) {
  throw new Error('Set DATABASE_URL to the Neon PostgreSQL connection string in Render Environment.');
}

const pool = new Pool(connectionString ? { connectionString } : {
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  ssl: process.env.DB_HOST?.endsWith('.neon.tech') ? true : undefined,
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL error:', err.code || err.name);
});

module.exports = pool;

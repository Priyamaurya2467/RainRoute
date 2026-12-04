import pg from 'pg';

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is missing. Check backend/.env');
}
const dbUrl = new URL(process.env.DATABASE_URL);

console.log('PostgreSQL connection target:', {
  host: dbUrl.hostname,
  port: dbUrl.port || '5432'
});
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production'
    ? { rejectUnauthorized: false }
    : false
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL error:', err.message);
});
import pg from 'pg';
import { env } from './env.js';

let poolInstance = null;

export function getPool() {
  if (poolInstance) {
    return poolInstance;
  }

  if (!env.DATABASE_URL) {
    return null;
  }

  const isLocal = env.DATABASE_URL.includes('localhost') || env.DATABASE_URL.includes('127.0.0.1');

  poolInstance = new pg.Pool({
    connectionString: env.DATABASE_URL,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
    ssl: isLocal ? false : { rejectUnauthorized: false }
  });

  poolInstance.on('error', (err) => {
    console.error('Unexpected error on idle PostgreSQL client', err);
  });

  return poolInstance;
}

export function setPool(customPool) {
  poolInstance = customPool;
}

export async function query(text, params) {
  const pool = getPool();
  if (!pool) {
    throw new Error('Database connection is not configured.');
  }
  return pool.query(text, params);
}

export async function withTransaction(callback) {
  const pool = getPool();
  if (!pool) {
    throw new Error('Database connection is not configured.');
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

import { createApp } from './app.js';
import { env } from './config/env.js';
import { getPool } from './config/db.js';

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`SyllabusForge API server listening on port ${env.PORT} in ${env.NODE_ENV} mode`);
});

async function shutdown(signal) {
  console.log(`Received ${signal}. Shutting down gracefully...`);
  server.close(async () => {
    try {
      const pool = getPool();
      if (pool) {
        await pool.end();
      }
    } catch (err) {
      console.error('Error closing database pool', err);
    }
    process.exit(0);
  });

  setTimeout(() => {
    console.error('Forced shutdown timeout reached');
    process.exit(1);
  }, 10000);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

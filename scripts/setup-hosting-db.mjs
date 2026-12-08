import 'dotenv/config';
import { initializeDatabase } from './init-local-db.mjs';
import { database } from './local-runtime.mjs';

const required = ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
const missing = required.filter((name) => !process.env[name]?.trim());
if (missing.length) {
  console.error(`Database setup failed: missing required environment variable(s): ${missing.join(', ')}.`);
  process.exitCode = 1;
} else {
  try { await initializeDatabase(); }
  finally { await database()?.end(); }
}

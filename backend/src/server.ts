import 'dotenv/config';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { ensureAdmin } from './bootstrap.js';
import { loadConfig } from './config.js';
import { openDatabase } from './db.js';

const config = loadConfig(process.env);
const db = openDatabase(config.databasePath);

if (config.adminEmail && config.adminPassword) {
  ensureAdmin(db, config.adminEmail, config.adminPassword);
}

// Present after "npm run build"; in development Vite serves the frontend.
const frontendBuild = fileURLToPath(new URL('../../frontend/dist', import.meta.url));
const staticDir = existsSync(frontendBuild) ? frontendBuild : undefined;

createApp({ db, jwtSecret: config.jwtSecret, staticDir }).listen(config.port, () => {
  console.log(`API listening on http://localhost:${config.port}`);
});

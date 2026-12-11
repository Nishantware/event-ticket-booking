// Creates backend/.env with a random JWT secret. Safe to run more than once.
import { existsSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const envPath = fileURLToPath(new URL('../backend/.env', import.meta.url));

if (existsSync(envPath)) {
  console.log('backend/.env already exists, leaving it unchanged.');
} else {
  writeFileSync(
    envPath,
    [
      'PORT=4000',
      'DATABASE_PATH=data/events.db',
      `JWT_SECRET=${randomBytes(32).toString('hex')}`,
      'ADMIN_EMAIL=admin@example.com',
      'ADMIN_PASSWORD=Admin@12345',
      '',
    ].join('\n'),
  );
  console.log('Created backend/.env');
}

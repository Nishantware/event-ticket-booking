import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role          TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin'))
  );

  -- Events are soft deleted so that booking history stays intact.
  -- Money is stored in paise (integers) to avoid floating point errors.
  CREATE TABLE IF NOT EXISTS events (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    code            TEXT NOT NULL,
    name            TEXT NOT NULL,
    venue           TEXT NOT NULL,
    category        TEXT NOT NULL,
    starts_at       TEXT NOT NULL,
    price_paise     INTEGER NOT NULL CHECK (price_paise >= 0),
    seats_available INTEGER NOT NULL CHECK (seats_available >= 0),
    deleted_at      TEXT
  );
  CREATE UNIQUE INDEX IF NOT EXISTS events_live_code ON events (code) WHERE deleted_at IS NULL;

  CREATE TABLE IF NOT EXISTS bookings (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL REFERENCES users (id),
    event_id    INTEGER NOT NULL REFERENCES events (id),
    tickets     INTEGER NOT NULL CHECK (tickets >= 1),
    total_paise INTEGER NOT NULL CHECK (total_paise >= 0),
    booked_at   TEXT NOT NULL,
    status      TEXT NOT NULL CHECK (status IN ('confirmed', 'cancelled'))
  );
`;

/** Opens (and if needed creates) the SQLite database and applies the schema. */
export function openDatabase(path: string): DatabaseSync {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec(SCHEMA);
  return db;
}

/** Runs the work atomically: either every statement is applied or none is. */
export function transaction<T>(db: DatabaseSync, work: () => T): T {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = work();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

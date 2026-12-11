/** Fills an empty database with demo events. Run with "npm run seed". */
import 'dotenv/config';
import { ensureAdmin } from './bootstrap.js';
import { loadConfig } from './config.js';
import { openDatabase } from './db.js';
import { EventRepository } from './events/event.repository.js';

const config = loadConfig(process.env);
const db = openDatabase(config.databasePath);
const events = new EventRepository(db);

if (config.adminEmail && config.adminPassword) {
  ensureAdmin(db, config.adminEmail, config.adminPassword);
}

/** A date relative to today so the demo events never go stale. */
const daysFromNow = (days: number, hour: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
};

const demo = [
  ['MUS-101', 'Monsoon Beats Live', 'Phoenix Arena, Pune', 'concert', 12, 19, 1499, 240],
  ['TECH-202', 'DevSummit India', 'Cidco Convention Centre', 'conference', 25, 9, 2999, 120],
  ['SPT-303', 'City Derby Final', 'Balewadi Stadium, Pune', 'sports', 8, 17, 499, 8],
  ['THR-404', 'The Midnight Monologues', 'Bal Gandharva Rang Mandir', 'theatre', 18, 20, 350, 0],
  ['MUS-105', 'Ragas at Sunrise', 'Shaniwar Wada Lawns', 'concert', 40, 6, 600, 90],
  ['TECH-206', 'Cloud Native Workshop', 'Hinjawadi Tech Park', 'conference', -3, 10, 800, 30],
] as const;

let added = 0;
for (const [code, name, venue, category, days, hour, price, seatsAvailable] of demo) {
  if (events.findByCode(code)) continue;
  events.create({ code, name, venue, category, startsAt: daysFromNow(days, hour), price, seatsAvailable });
  added += 1;
}
console.log(`Seeded ${added} event(s). Admin: ${config.adminEmail ?? 'not configured'}`);

import type { DatabaseSync, SQLInputValue } from 'node:sqlite';
import type { EventInput, SearchFilters } from './event.schemas.js';

export interface Event extends EventInput {
  id: number;
}

type EventRow = Omit<Event, 'price'> & { pricePaise: number };

const SELECT = `
  SELECT id, code, name, venue, category, starts_at AS startsAt,
         price_paise AS pricePaise, seats_available AS seatsAvailable
  FROM events WHERE deleted_at IS NULL`;

export const toPaise = (rupees: number) => Math.round(rupees * 100);

/** A LIKE pattern in which the user's % and _ are ordinary characters. */
const contains = (term: string | undefined) => term && `%${term.replace(/[\\%_]/g, '\\$&')}%`;

const toEvent = ({ pricePaise, ...row }: EventRow): Event => ({ ...row, price: pricePaise / 100 });

const toColumns = (e: EventInput): SQLInputValue[] => [
  e.code, e.name, e.venue, e.category, e.startsAt, toPaise(e.price), e.seatsAvailable,
];

/** All SQL touching the events table lives here. Deleted events are invisible. */
export class EventRepository {
  constructor(private readonly db: DatabaseSync) {}

  findById(id: number): Event | undefined {
    const row = this.db.prepare(`${SELECT} AND id = ?`).get(id) as EventRow | undefined;
    return row && toEvent(row);
  }

  findByCode(code: string): Event | undefined {
    const row = this.db.prepare(`${SELECT} AND code = ?`).get(code) as EventRow | undefined;
    return row && toEvent(row);
  }

  /** Upcoming events matching every supplied filter, soonest first. */
  findUpcoming(now: Date, filters: SearchFilters = {}): Event[] {
    const conditions = ['starts_at > ?'];
    const values: SQLInputValue[] = [now.toISOString()];
    const where = (condition: string, value: SQLInputValue | undefined) => {
      if (value === undefined) return;
      conditions.push(condition);
      values.push(value);
    };

    where("name LIKE ? ESCAPE '\\'", contains(filters.name));
    where("venue LIKE ? ESCAPE '\\'", contains(filters.venue));
    where('category = ?', filters.category);
    where('starts_at >= ?', filters.dateFrom);
    where('starts_at <= ?', filters.dateTo);
    where('price_paise >= ?', filters.minPrice === undefined ? undefined : toPaise(filters.minPrice));
    where('price_paise <= ?', filters.maxPrice === undefined ? undefined : toPaise(filters.maxPrice));

    const rows = this.db
      .prepare(`${SELECT} AND ${conditions.join(' AND ')} ORDER BY starts_at, id`)
      .all(...values) as unknown as EventRow[];
    return rows.map(toEvent);
  }

  create(input: EventInput): Event {
    const { lastInsertRowid } = this.db
      .prepare(
        `INSERT INTO events (code, name, venue, category, starts_at, price_paise, seats_available)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(...toColumns(input));
    return { id: Number(lastInsertRowid), ...input };
  }

  update(event: Event): Event {
    this.db
      .prepare(
        `UPDATE events SET code = ?, name = ?, venue = ?, category = ?, starts_at = ?,
         price_paise = ?, seats_available = ? WHERE id = ?`,
      )
      .run(...toColumns(event), event.id);
    return event;
  }

  /** A negative amount takes seats; a positive one returns or adds them. */
  adjustSeats(id: number, amount: number): void {
    this.db.prepare('UPDATE events SET seats_available = seats_available + ? WHERE id = ?').run(amount, id);
  }

  softDelete(id: number, now: Date): void {
    this.db.prepare('UPDATE events SET deleted_at = ? WHERE id = ?').run(now.toISOString(), id);
  }
}

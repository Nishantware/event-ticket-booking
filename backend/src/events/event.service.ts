import type { DatabaseSync } from 'node:sqlite';
import type { BookingRepository } from '../bookings/booking.repository.js';
import { transaction } from '../db.js';
import { AppError } from '../http/errors.js';
import type { Event, EventRepository } from './event.repository.js';
import { hasStarted } from './has-started.js';
import { MAX_SEATS, type EventInput, type SearchFilters } from './event.schemas.js';

export class EventService {
  constructor(
    private readonly db: DatabaseSync,
    private readonly events: EventRepository,
    private readonly bookings: BookingRepository,
    private readonly now: () => Date,
  ) {}

  listUpcoming(): Event[] {
    return this.events.findUpcoming(this.now());
  }

  search(filters: SearchFilters): Event[] {
    return this.events.findUpcoming(this.now(), filters);
  }

  get(id: number): Event {
    const event = this.events.findById(id);
    if (!event) throw new AppError(404, 'Event not found');
    return event;
  }

  create(input: EventInput): Event {
    this.assertCodeIsFree(input.code);
    return this.events.create(input);
  }

  update(id: number, changes: Partial<EventInput>): Event {
    const current = this.get(id);
    if (changes.code) this.assertCodeIsFree(changes.code, id);
    return this.events.update({ ...current, ...changes });
  }

  addSeats(id: number, seats: number): Event {
    const event = this.get(id);
    if (event.seatsAvailable + seats > MAX_SEATS) {
      throw new AppError(400, `seats: an event cannot have more than ${MAX_SEATS} seats available`);
    }
    this.events.adjustSeats(id, seats);
    return this.get(id);
  }

  /** Removes an event. Bookings for an event that has not started are cancelled with it. */
  delete(id: number): void {
    const event = this.get(id);
    const now = this.now();
    transaction(this.db, () => {
      if (!hasStarted(event.startsAt, now)) this.bookings.cancelAllForEvent(id);
      this.events.softDelete(id, now);
    });
  }

  private assertCodeIsFree(code: string, ownId?: number): void {
    const holder = this.events.findByCode(code);
    if (holder && holder.id !== ownId) throw new AppError(409, `Event code ${code} is already in use`);
  }
}

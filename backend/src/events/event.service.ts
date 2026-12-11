import { AppError } from '../http/errors.js';
import type { Event, EventRepository } from './event.repository.js';
import type { EventInput, SearchFilters } from './event.schemas.js';

export class EventService {
  constructor(
    private readonly events: EventRepository,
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

  delete(id: number): void {
    this.get(id);
    this.events.softDelete(id, this.now());
  }

  private assertCodeIsFree(code: string, ownId?: number): void {
    const holder = this.events.findByCode(code);
    if (holder && holder.id !== ownId) throw new AppError(409, `Event code ${code} is already in use`);
  }
}

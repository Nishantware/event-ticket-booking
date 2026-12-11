import type { DatabaseSync } from 'node:sqlite';

export type BookingStatus = 'confirmed' | 'cancelled';

export interface Booking {
  id: number;
  userId: number;
  eventId: number;
  tickets: number;
  totalPaise: number;
  bookedAt: string;
  status: BookingStatus;
}

/** A booking joined with the event it is for (even if since deleted). */
export interface BookingDetails extends Booking {
  eventCode: string;
  eventName: string;
  eventVenue: string;
  eventStartsAt: string;
}

const SELECT = `
  SELECT b.id, b.user_id AS userId, b.event_id AS eventId, b.tickets,
         b.total_paise AS totalPaise, b.booked_at AS bookedAt, b.status,
         e.code AS eventCode, e.name AS eventName, e.venue AS eventVenue,
         e.starts_at AS eventStartsAt
  FROM bookings b JOIN events e ON e.id = b.event_id`;

export class BookingRepository {
  constructor(private readonly db: DatabaseSync) {}

  findById(id: number): BookingDetails | undefined {
    return this.db.prepare(`${SELECT} WHERE b.id = ?`).get(id) as BookingDetails | undefined;
  }

  findByUser(userId: number): BookingDetails[] {
    return this.db
      .prepare(`${SELECT} WHERE b.user_id = ? ORDER BY b.booked_at DESC, b.id DESC`)
      .all(userId) as unknown as BookingDetails[];
  }

  create(booking: Omit<Booking, 'id' | 'status'>): number {
    const { lastInsertRowid } = this.db
      .prepare(
        `INSERT INTO bookings (user_id, event_id, tickets, total_paise, booked_at, status)
         VALUES (?, ?, ?, ?, ?, 'confirmed')`,
      )
      .run(booking.userId, booking.eventId, booking.tickets, booking.totalPaise, booking.bookedAt);
    return Number(lastInsertRowid);
  }

  cancel(id: number): void {
    this.db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(id);
  }

  cancelAllForEvent(eventId: number): void {
    this.db.prepare("UPDATE bookings SET status = 'cancelled' WHERE event_id = ?").run(eventId);
  }
}

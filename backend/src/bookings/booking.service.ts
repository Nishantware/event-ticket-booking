import type { DatabaseSync } from 'node:sqlite';
import { transaction } from '../db.js';
import { toPaise, type EventRepository } from '../events/event.repository.js';
import { AppError } from '../http/errors.js';
import type { BookingDetails, BookingRepository } from './booking.repository.js';

export class BookingService {
  constructor(
    private readonly db: DatabaseSync,
    private readonly events: EventRepository,
    private readonly bookings: BookingRepository,
    private readonly now: () => Date,
  ) {}

  book(userId: number, eventId: number, tickets: number) {
    const id = transaction(this.db, () => {
      const event = this.events.findById(eventId);
      if (!event) throw new AppError(404, 'Event not found');
      if (this.hasStarted(event.startsAt)) {
        throw new AppError(409, 'This event has already started and can no longer be booked');
      }
      if (event.seatsAvailable === 0) throw new AppError(409, 'This event is sold out');
      if (tickets > event.seatsAvailable) {
        const noun = event.seatsAvailable === 1 ? 'seat is' : 'seats are';
        throw new AppError(409, `Only ${event.seatsAvailable} ${noun} available`);
      }
      this.events.adjustSeats(eventId, -tickets);
      return this.bookings.create({
        userId,
        eventId,
        tickets,
        totalPaise: toPaise(event.price) * tickets,
        bookedAt: this.now().toISOString(),
      });
    });
    return this.present(this.bookings.findById(id)!);
  }

  listForUser(userId: number) {
    return this.bookings.findByUser(userId).map((booking) => this.present(booking));
  }

  cancel(userId: number, bookingId: number) {
    transaction(this.db, () => {
      const booking = this.bookings.findById(bookingId);
      if (!booking) throw new AppError(404, 'Booking not found');
      if (booking.userId !== userId) throw new AppError(403, 'You can only cancel your own bookings');
      if (booking.status === 'cancelled') throw new AppError(409, 'This booking is already cancelled');
      if (this.hasStarted(booking.eventStartsAt)) {
        throw new AppError(409, 'The event has already started, so this booking cannot be cancelled');
      }
      this.bookings.cancel(bookingId);
      this.events.adjustSeats(booking.eventId, booking.tickets);
    });
    return this.present(this.bookings.findById(bookingId)!);
  }

  private hasStarted(startsAt: string): boolean {
    return new Date(startsAt) <= this.now();
  }

  /** The API shape of a booking; the server decides whether it is cancellable. */
  private present(booking: BookingDetails) {
    return {
      id: booking.id,
      tickets: booking.tickets,
      totalPrice: booking.totalPaise / 100,
      bookedAt: booking.bookedAt,
      status: booking.status,
      cancellable: booking.status === 'confirmed' && !this.hasStarted(booking.eventStartsAt),
      event: {
        id: booking.eventId,
        code: booking.eventCode,
        name: booking.eventName,
        venue: booking.eventVenue,
        startsAt: booking.eventStartsAt,
      },
    };
  }
}

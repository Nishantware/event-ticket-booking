import express, { type Express } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { BookingRepository } from './bookings/booking.repository.js';
import { bookingRoutes, eventBookingRoutes } from './bookings/booking.routes.js';
import { BookingService } from './bookings/booking.service.js';
import { authRoutes } from './auth/auth.routes.js';
import { AuthService } from './auth/auth.service.js';
import { EventRepository } from './events/event.repository.js';
import { eventRoutes } from './events/event.routes.js';
import { EventService } from './events/event.service.js';
import { requireAuth } from './http/auth.middleware.js';
import { errorHandler } from './http/errors.js';
import { UserRepository } from './users/user.repository.js';

export interface AppDependencies {
  db: DatabaseSync;
  jwtSecret: string;
  /** Injectable so time-based business rules can be tested deterministically. */
  now?: () => Date;
}

/** Composition root: builds repositories, services and routes. */
export function createApp({ db, jwtSecret, now = () => new Date() }: AppDependencies): Express {
  const auth = new AuthService(new UserRepository(db), jwtSecret);
  const eventRepository = new EventRepository(db);
  const bookingRepository = new BookingRepository(db);
  const events = new EventService(db, eventRepository, bookingRepository, now);
  const bookings = new BookingService(db, eventRepository, bookingRepository, now);

  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes(auth));
  app.use('/api/events', requireAuth(auth), eventRoutes(events));
  app.use('/api/events', requireAuth(auth), eventBookingRoutes(bookings));
  app.use('/api/bookings', requireAuth(auth), bookingRoutes(bookings));
  app.use(errorHandler);
  return app;
}

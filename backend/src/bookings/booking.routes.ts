import { Router } from 'express';
import { bookSchema } from '../events/event.schemas.js';
import { parse } from '../http/errors.js';
import { parseId } from '../http/params.js';
import type { BookingService } from './booking.service.js';

/** Mounted under /api/events. */
export function eventBookingRoutes(bookings: BookingService): Router {
  const router = Router();

  router.post('/:id/book', (req, res) => {
    const { tickets } = parse(bookSchema, req.body);
    res.status(201).json(bookings.book(req.user!.id, parseId(req.params.id, 'Event'), tickets));
  });

  return router;
}

/** Mounted under /api/bookings. */
export function bookingRoutes(bookings: BookingService): Router {
  const router = Router();

  router.get('/me', (req, res) => {
    res.json(bookings.listForUser(req.user!.id));
  });

  router.post('/:id/cancel', (req, res) => {
    res.json(bookings.cancel(req.user!.id, parseId(req.params.id, 'Booking')));
  });

  return router;
}

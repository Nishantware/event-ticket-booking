import { Router } from 'express';
import { requireAdmin } from '../http/auth.middleware.js';
import { parse } from '../http/errors.js';
import { parseId } from '../http/params.js';
import {
  addSeatsSchema,
  createEventSchema,
  searchSchema,
  updateEventSchema,
} from './event.schemas.js';
import type { EventService } from './event.service.js';

export function eventRoutes(events: EventService): Router {
  const router = Router();
  const idOf = (raw: unknown) => parseId(raw, 'Event');

  router.get('/', (_req, res) => {
    res.json(events.listUpcoming());
  });

  router.get('/search', (req, res) => {
    res.json(events.search(parse(searchSchema, req.query)));
  });

  router.post('/', requireAdmin, (req, res) => {
    res.status(201).json(events.create(parse(createEventSchema, req.body)));
  });

  router.post('/:id/add-seats', requireAdmin, (req, res) => {
    const { seats } = parse(addSeatsSchema, req.body);
    res.json(events.addSeats(idOf(req.params.id), seats));
  });

  router.put('/:id', requireAdmin, (req, res) => {
    res.json(events.update(idOf(req.params.id), parse(updateEventSchema, req.body)));
  });

  router.delete('/:id', requireAdmin, (req, res) => {
    events.delete(idOf(req.params.id));
    res.status(204).end();
  });

  return router;
}

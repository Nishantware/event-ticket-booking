import { z } from 'zod';

export const MAX_SEATS = 1_000_000;

const text = (max: number) => z.string('is required').trim().min(1, 'is required').max(max);

/** ISO 8601 with an explicit offset, normalised to UTC. */
export const dateTime = z.iso
  .datetime({ offset: true, error: 'must be an ISO 8601 date-time with a timezone' })
  .transform((value) => new Date(value).toISOString());

const price = z
  .number('must be a number')
  .min(0, 'cannot be negative')
  .max(10_000_000)
  .multipleOf(0.01, 'can have at most 2 decimal places');

export const createEventSchema = z.object({
  code: text(30).toUpperCase(),
  name: text(120),
  venue: text(120),
  category: text(40).toLowerCase(),
  startsAt: dateTime,
  price,
  seatsAvailable: z
    .number('must be a whole number')
    .int('must be a whole number')
    .min(0, 'cannot be negative')
    .max(MAX_SEATS),
});

export const updateEventSchema = createEventSchema
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, 'Provide at least one field to update');

export type EventInput = z.infer<typeof createEventSchema>;

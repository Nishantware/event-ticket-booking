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

const positiveCount = z
  .number('must be a whole number of at least 1')
  .int('must be a whole number of at least 1')
  .min(1, 'must be a whole number of at least 1');

export const addSeatsSchema = z.object({ seats: positiveCount.max(MAX_SEATS) });
export const bookSchema = z.object({ tickets: positiveCount });

/** Query strings arrive as text and an empty value means "no filter". */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema.optional());

/** Accepts a full date-time, or a date that covers that whole UTC day. */
const rangeBound = (timeOfDay: string) =>
  z.union(
    [z.iso.date().transform((day) => new Date(`${day}T${timeOfDay}Z`).toISOString()), dateTime],
    { error: 'must be a date (YYYY-MM-DD) or an ISO 8601 date-time' },
  );

const priceBound = z.coerce.number('must be a number').min(0, 'cannot be negative');

export const searchSchema = z
  .object({
    name: optional(z.string().trim()),
    venue: optional(z.string().trim()),
    category: optional(z.string().trim().toLowerCase()),
    dateFrom: optional(rangeBound('00:00:00.000')),
    dateTo: optional(rangeBound('23:59:59.999')),
    minPrice: optional(priceBound),
    maxPrice: optional(priceBound),
  })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    message: 'cannot be greater than maxPrice',
    path: ['minPrice'],
  })
  .refine((q) => !q.dateFrom || !q.dateTo || q.dateFrom <= q.dateTo, {
    message: 'cannot be after dateTo',
    path: ['dateFrom'],
  });

export type SearchFilters = z.infer<typeof searchSchema>;
export type EventInput = z.infer<typeof createEventSchema>;

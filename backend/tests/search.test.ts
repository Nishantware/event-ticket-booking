import { beforeEach, describe, expect, it } from 'vitest';
import { anEvent, bearer, createTestContext } from './helpers.js';

let ctx: ReturnType<typeof createTestContext>;
let token: string;

beforeEach(async () => {
  ctx = createTestContext();
  const admin = await ctx.loginAsAdmin();
  token = (await ctx.registerUser()).token;

  const events = [
    anEvent({ code: 'ROCK', name: 'Rock Night', venue: 'Phoenix Arena', category: 'concert', price: 500, startsAt: '2027-02-10T18:00:00Z' }),
    anEvent({ code: 'DEV', name: 'DevConf 100%', venue: 'Town Hall', category: 'conference', price: 1500, startsAt: '2027-03-15T09:00:00Z' }),
    anEvent({ code: 'DERBY', name: 'City Derby', venue: 'Phoenix Stadium', category: 'sports', price: 250, startsAt: '2027-04-20T14:00:00Z' }),
    anEvent({ code: 'OLD', name: 'Rock Rewind', startsAt: '2027-01-01T18:00:00Z' }),
  ];
  for (const event of events) await ctx.api.post('/api/events').set(bearer(admin)).send(event);
});

const search = (query: Record<string, string>) => ctx.api.get('/api/events/search').set(bearer(token)).query(query);
const codes = async (query: Record<string, string>) =>
  (await search(query)).body.map((e: { code: string }) => e.code);

describe('GET /api/events/search', () => {
  it.each<[string, Record<string, string>, string[]]>([
    ['partial name, any case', { name: 'rOcK' }, ['ROCK']],
    ['partial venue', { venue: 'phoenix' }, ['ROCK', 'DERBY']],
    ['category, any case', { category: 'Conference' }, ['DEV']],
    ['from date', { dateFrom: '2027-03-15' }, ['DEV', 'DERBY']],
    ['to date, including the whole day', { dateTo: '2027-03-15' }, ['ROCK', 'DEV']],
    ['date-time range', { dateFrom: '2027-02-01T00:00:00Z', dateTo: '2027-02-28T00:00:00Z' }, ['ROCK']],
    ['price range, inclusive', { minPrice: '250', maxPrice: '500' }, ['ROCK', 'DERBY']],
    ['combined filters', { venue: 'phoenix', maxPrice: '300' }, ['DERBY']],
    ['blank values are ignored', { name: '', minPrice: '' }, ['ROCK', 'DEV', 'DERBY']],
    ['% is matched literally', { name: '%' }, ['DEV']],
    ['_ is matched literally', { name: '_' }, []],
  ])('filters by %s', async (_label, query, expected) => {
    expect(await codes(query)).toEqual(expected);
  });

  it.each<[string, Record<string, string>]>([
    ['minPrice', { minPrice: 'cheap' }],
    ['dateFrom', { dateFrom: '15-03-2027' }],
    ['dateTo', { dateTo: '2027-02-31' }],
    ['minPrice', { minPrice: '900', maxPrice: '100' }],
    ['dateFrom', { dateFrom: '2027-05-01', dateTo: '2027-04-01' }],
  ])('rejects a bad %s', async (field, query) => {
    const res = await search(query);

    expect(res.status).toBe(400);
    expect(res.body.error).toContain(field);
  });
});

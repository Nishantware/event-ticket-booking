# Test report

Generated 11 December 2026, 12:10 IST with Node v22.23.5, by running `vitest run --reporter=verbose --coverage` in each package.

## Backend

```

 RUN  v5.1.2 backend
      Coverage enabled with v8

 ✓ tests/events.test.ts > access control > requires a token for get /api/events 122ms
 ✓ tests/events.test.ts > access control > requires a token for get /api/events/search 79ms
 ✓ tests/events.test.ts > access control > requires a token for post /api/events 78ms
 ✓ tests/events.test.ts > access control > requires a token for put /api/events/1 77ms
 ✓ tests/events.test.ts > access control > requires a token for delete /api/events/1 85ms
 ✓ tests/events.test.ts > access control > rejects a forged token 76ms
 ✓ tests/events.test.ts > access control > forbids a normal user from post /api/events 80ms
 ✓ tests/events.test.ts > access control > forbids a normal user from put /api/events/1 76ms
 ✓ tests/events.test.ts > access control > forbids a normal user from delete /api/events/1 77ms
 ✓ tests/events.test.ts > POST /api/events > stores and returns every event field 85ms
 ✓ tests/events.test.ts > POST /api/events > rejects a duplicate event code, ignoring case and spaces 88ms
 ✓ tests/events.test.ts > POST /api/events > rejects an invalid code 91ms
 ✓ tests/events.test.ts > POST /api/events > rejects an invalid name 87ms
 ✓ tests/events.test.ts > POST /api/events > rejects an invalid venue 83ms
 ✓ tests/events.test.ts > POST /api/events > rejects an invalid category 79ms
 ✓ tests/events.test.ts > POST /api/events > rejects an invalid startsAt 79ms
 ✓ tests/events.test.ts > POST /api/events > rejects an invalid startsAt 82ms
 ✓ tests/events.test.ts > POST /api/events > rejects an invalid price 103ms
 ✓ tests/events.test.ts > POST /api/events > rejects an invalid price 80ms
 ✓ tests/events.test.ts > POST /api/events > rejects an invalid seatsAvailable 79ms
 ✓ tests/events.test.ts > POST /api/events > rejects an invalid seatsAvailable 79ms
 ✓ tests/events.test.ts > GET /api/events > lists only upcoming events, soonest first 85ms
 ✓ tests/events.test.ts > PUT /api/events/:id > updates only the supplied fields 85ms
 ✓ tests/events.test.ts > PUT /api/events/:id > lets an event keep its own code 83ms
 ✓ tests/events.test.ts > PUT /api/events/:id > rejects taking another event’s code and changes nothing 86ms
 ✓ tests/events.test.ts > PUT /api/events/:id > rejects an empty update 82ms
 ✓ tests/events.test.ts > PUT /api/events/:id > returns 404 for unknown id 999 81ms
 ✓ tests/events.test.ts > PUT /api/events/:id > returns 404 for unknown id abc 80ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > removes the event and frees its code 88ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > returns 404 when deleting twice 82ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by partial name, any case 156ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by partial venue 86ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by category, any case 86ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by from date 86ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by to date, including the whole day 86ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by date-time range 86ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by price range, inclusive 86ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by combined filters 88ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by blank values are ignored 86ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by % is matched literally 90ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by _ is matched literally 86ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects a bad minPrice 88ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects a bad dateFrom 86ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects a bad dateTo 85ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects a bad minPrice 87ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects a bad dateFrom 96ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > records the booking and reduces the seats available 188ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > keeps the price paid even if the event price changes later 114ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > allows booking exactly the remaining seats, then reports sold out 107ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects more tickets than are available without changing seats 109ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects a ticket count of 0 106ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects a ticket count of -1 108ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects a ticket count of 1.5 104ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects a ticket count of "2" 108ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects a ticket count of null 109ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects a ticket count of undefined 88ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > refuses an event that has started exactly now 82ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > refuses an event that is long past 86ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 404 for a missing or deleted event 84ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > requires a token 80ms
 ✓ tests/bookings.test.ts > GET /api/bookings/me > shows only the caller’s bookings, newest first 169ms
 ✓ tests/bookings.test.ts > GET /api/bookings/me > requires a token 94ms
 ✓ tests/cancellation.test.ts > POST /api/bookings/:id/cancel > marks the booking cancelled and returns its seats 177ms
 ✓ tests/cancellation.test.ts > POST /api/bookings/:id/cancel > cannot be done twice 108ms
 ✓ tests/cancellation.test.ts > POST /api/bookings/:id/cancel > is limited to the user who made the booking, even for admins 198ms
 ✓ tests/cancellation.test.ts > POST /api/bookings/:id/cancel > is refused once the event has started 116ms
 ✓ tests/cancellation.test.ts > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 113ms
 ✓ tests/cancellation.test.ts > deleting an event that has bookings > cancels upcoming bookings but keeps them in history 114ms
 ✓ tests/cancellation.test.ts > deleting an event that has bookings > leaves bookings for a finished event as confirmed 114ms
 ✓ tests/auth.test.ts > POST /api/auth/register > creates a normal user and returns a token without the password hash 124ms
 ✓ tests/auth.test.ts > POST /api/auth/register > ignores any attempt to register as an admin 77ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects an email that is already registered, ignoring case 145ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects an invalid name with a clear error 4ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects an invalid email with a clear error 3ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects an invalid password with a clear error 3ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects an invalid password with a clear error 3ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects malformed JSON with a clear error 4ms
 ✓ tests/auth.test.ts > POST /api/auth/register > reports an oversized body as a client error, not a server fault 5ms
 ✓ tests/auth.test.ts > POST /api/auth/login > returns a token for correct credentials 146ms
 ✓ tests/auth.test.ts > POST /api/auth/login > rejects a wrong password with the same generic message 147ms
 ✓ tests/auth.test.ts > POST /api/auth/login > rejects a unknown email with the same generic message 75ms
 ✓ tests/add-seats.test.ts > POST /api/events/:id/add-seats > increases the seats available 80ms
 ✓ tests/add-seats.test.ts > POST /api/events/:id/add-seats > rejects 0 seats 12ms
 ✓ tests/add-seats.test.ts > POST /api/events/:id/add-seats > rejects -5 seats 10ms
 ✓ tests/add-seats.test.ts > POST /api/events/:id/add-seats > rejects 2.5 seats 10ms
 ✓ tests/add-seats.test.ts > POST /api/events/:id/add-seats > rejects "10" seats 10ms
 ✓ tests/add-seats.test.ts > POST /api/events/:id/add-seats > rejects undefined seats 9ms
 ✓ tests/add-seats.test.ts > POST /api/events/:id/add-seats > rejects a total beyond the supported maximum 10ms
 ✓ tests/add-seats.test.ts > POST /api/events/:id/add-seats > is admin only 96ms
 ✓ tests/add-seats.test.ts > POST /api/events/:id/add-seats > returns 404 for an unknown event 10ms
 ✓ tests/bootstrap.test.ts > startup > creates the configured admin once, and data survives a restart 182ms
 ✓ tests/bootstrap.test.ts > startup > refuses to start without a JWT secret 1ms
 ✓ tests/bootstrap.test.ts > startup > serves the built frontend, including deep links, without hiding API 404s 11ms

 Test Files  7 passed (7)
      Tests  93 passed (93)
   Start at  12:10:01
   Duration  10.18s (tests 86%, import 12%, worker 1%, transform 1%)

    Isolate  7 workers spawned · ~97ms startup each (spawn + environment, per file)
             at least ~582ms faster with isolate: false — reuses workers across files instead of one per file

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   98.54 |       92 |   98.87 |   98.36 |                   
 src               |   95.12 |    61.53 |    87.5 |   94.59 |                   
  app.ts           |   94.73 |    66.66 |      75 |   94.44 | 26                
  config.ts        |   66.66 |    33.33 |     100 |      50 | 12                
 src/bookings      |     100 |       95 |     100 |     100 |                   
  ...ng.service.ts |     100 |       95 |     100 |     100 | 25                
 src/http          |   94.11 |    91.66 |     100 |   93.33 |                   
  errors.ts        |      90 |    83.33 |     100 |   89.47 | 37-38             
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 98.54% ( 271/275 )
Branches     : 92% ( 92/100 )
Functions    : 98.87% ( 88/89 )
Lines        : 98.36% ( 241/245 )
================================================================================
```

## Frontend

```

 RUN  v5.1.2 frontend
      Coverage enabled with v8

 ✓ tests/admin.test.tsx > admin > is hidden from normal users 103ms
 ✓ tests/admin.test.tsx > admin > adds an event 414ms
 ✓ tests/admin.test.tsx > admin > shows a duplicate code error and keeps what was typed 291ms
 ✓ tests/admin.test.tsx > admin > updates an event without overwriting the live seat count 91ms
 ✓ tests/admin.test.tsx > admin > adds seats 60ms
 ✓ tests/admin.test.tsx > admin > deletes only after confirmation 60ms
 ✓ tests/auth.test.tsx > signing in > sends visitors without a session to the login form 79ms
 ✓ tests/auth.test.tsx > signing in > logs in and then shows upcoming events using the token 181ms
 ✓ tests/auth.test.tsx > signing in > shows the server error when login fails 128ms
 ✓ tests/auth.test.tsx > signing in > registers a new account 159ms
 ✓ tests/auth.test.tsx > signing in > returns to login when the session has expired 23ms
 ✓ tests/auth.test.tsx > signing in > logs out on request 38ms
 ✓ tests/events.test.tsx > events dashboard > disables booking for sold out and already started events 148ms
 ✓ tests/events.test.tsx > events dashboard > books the chosen number of tickets and refreshes the seats 116ms
 ✓ tests/events.test.tsx > events dashboard > shows why a booking was refused 57ms
 ✓ tests/events.test.tsx > events dashboard > searches with the chosen filters and can clear them 205ms
 ✓ tests/events.test.tsx > events dashboard > reports a failure to load 12ms
 ✓ tests/bookings.test.tsx > My Bookings > offers Cancel only on bookings that can still be cancelled 115ms
 ✓ tests/bookings.test.tsx > My Bookings > cancels after confirmation 65ms
 ✓ tests/bookings.test.tsx > My Bookings > invites the user to browse when there are none 14ms

 Test Files  4 passed (4)
      Tests  20 passed (20)
   Start at  12:10:12
   Duration  5.08s (tests 54%, environment 26%, setup 10%, import 6%, worker 3%, transform 1%)

    Isolate  4 workers spawned · ~374ms startup each (spawn + environment, per file)
             at least ~1.12s faster with isolate: false — reuses workers across files instead of one per file

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   94.23 |    93.02 |   92.77 |   95.92 |                   
 src               |   93.05 |    86.66 |   95.83 |   96.77 |                   
  api.ts           |    91.3 |    94.44 |      80 |   94.73 | 23                
  format.ts        |     100 |       50 |     100 |     100 | 13                
  session.tsx      |   88.23 |       75 |     100 |   93.75 | 17                
  useResource.ts   |   94.44 |       75 |     100 |     100 | 16                
 src/components    |   97.05 |    96.72 |   95.23 |   96.82 |                   
  EventTicket.tsx  |   96.15 |       96 |   85.71 |   96.15 | 70                
  SearchForm.tsx   |   95.45 |    83.33 |     100 |   94.44 | 14                
 src/pages         |    93.2 |    92.59 |   89.47 |   94.79 |                   
  AdminPage.tsx    |   91.83 |       80 |   88.88 |   93.61 | 46,96,153         
  BookingsPage.tsx |   86.66 |    90.47 |   83.33 |   86.66 | 45,85             
  EventsPage.tsx   |   95.23 |      100 |      90 |     100 |                   
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 94.23% ( 229/243 )
Branches     : 93.02% ( 160/172 )
Functions    : 92.77% ( 77/83 )
Lines        : 95.92% ( 212/221 )
================================================================================
```

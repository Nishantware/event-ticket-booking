import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EventTicket } from '../components/EventTicket';
import { CATEGORIES, SearchForm } from '../components/SearchForm';
import type { EventDetails } from '../types';
import { useResource } from '../useResource';

/** The current time, refreshed so Book buttons disable when an event begins. */
function useNow(intervalMs = 15_000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}

export function EventsPage() {
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const { data: events, error, reload } = useResource<EventDetails>(query ? `/events/search?${query}` : '/events');
  const now = useNow();
  const categories = [...new Set([...CATEGORIES, ...(events ?? []).map((e) => e.category)])];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-4xl font-extrabold sm:text-5xl">What’s on</h1>
      <SearchForm
        categories={categories}
        onSearch={(next) => {
          setNotice('');
          setQuery(next);
          reload();
        }}
      />

      {notice && (
        <p role="status" className="notice">
          {notice}{' '}
          <Link to="/bookings" className="underline">
            View my bookings
          </Link>
        </p>
      )}
      {error && (
        <p role="alert" className="alert">
          {error}
        </p>
      )}
      {!events && !error && <p className="text-mist">Loading events…</p>}
      {events?.length === 0 && (
        <p className="text-mist">
          {query ? 'No events match those filters. Try widening your search.' : 'There are no upcoming events yet.'}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {events?.map((event) => (
          <EventTicket
            key={event.id}
            event={event}
            now={now}
            onBooked={(message) => {
              setNotice(message);
              reload();
            }}
          />
        ))}
      </div>
    </div>
  );
}

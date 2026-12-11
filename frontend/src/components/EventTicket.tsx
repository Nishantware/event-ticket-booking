import { useState, type FormEvent } from 'react';
import { useApi } from '../api';
import { formatPrice, plural } from '../format';
import type { EventDetails } from '../types';

const STUB_COLOURS: Record<string, string> = {
  concert: 'bg-rani text-white',
  conference: 'bg-[#3441a8] text-white',
  sports: 'bg-leaf text-white',
  theatre: 'bg-[#6d2580] text-white',
};

interface Props {
  event: EventDetails;
  now: Date;
  onBooked: (message: string) => void;
}

/** An event drawn as a ticket: the date on the tear-off stub, details beside it. */
export function EventTicket({ event, now, onBooked }: Props) {
  const [choosing, setChoosing] = useState(false);
  const date = new Date(event.startsAt);
  const started = date <= now;
  const soldOut = event.seatsAvailable === 0;
  const unavailable = started || soldOut;

  return (
    <article className="flex overflow-hidden rounded-2xl bg-white shadow-[0_2px_0_var(--color-line)]">
      <div
        className={`relative flex w-24 shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-paper py-4 ${
          unavailable ? 'bg-mist text-white' : (STUB_COLOURS[event.category] ?? 'bg-marigold text-ink')
        }`}
      >
        <span className="notch -top-2.5" />
        <span className="text-sm font-semibold">{date.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
        <span className="font-display text-4xl font-extrabold leading-none">{date.getDate()}</span>
        <span className="text-sm font-semibold">
          {date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
        </span>
        <span className="notch -bottom-2.5" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
        <div>
          <h2 className="text-xl font-bold break-words">{event.name}</h2>
          <p className="text-mist">{event.venue}</p>
          <p className="text-sm text-mist">
            <span className="capitalize">{event.category}</span> at{' '}
            {date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}
          </p>
        </div>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-display text-2xl font-bold">{formatPrice(event.price)}</p>
            <p className={`text-sm font-semibold ${event.seatsAvailable <= 10 ? 'text-rani' : 'text-leaf'}`}>
              {soldOut ? 'No seats left' : `${plural(event.seatsAvailable, 'seat')} left`}
            </p>
          </div>
          {!(choosing && !unavailable) && (
            <button type="button" className="btn-primary" disabled={unavailable} onClick={() => setChoosing(true)}>
              {started ? 'Started' : soldOut ? 'Sold out' : 'Book'}
            </button>
          )}
        </div>

        {choosing && !unavailable && (
          <BookingForm
            event={event}
            onClose={() => setChoosing(false)}
            onBooked={(message) => {
              setChoosing(false);
              onBooked(message);
            }}
          />
        )}
      </div>
    </article>
  );
}

function BookingForm({
  event,
  onBooked,
  onClose,
}: {
  event: EventDetails;
  onBooked: (message: string) => void;
  onClose: () => void;
}) {
  const api = useApi();
  const [tickets, setTickets] = useState('1');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const count = Number(tickets);
      await api(`/events/${event.id}/book`, 'POST', { tickets: count });
      onBooked(`Booked ${plural(count, 'ticket')} for ${event.name}.`);
    } catch (cause) {
      setError((cause as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3 border-t border-line pt-3">
      <div className="flex items-end justify-between gap-3">
        <label className="field w-24">
          Tickets
          <input
            className="input"
            type="number"
            min={1}
            max={event.seatsAvailable}
            step={1}
            required
            autoFocus
            value={tickets}
            onChange={(e) => setTickets(e.target.value)}
          />
        </label>
        <p className="text-right text-sm text-mist">
          Total
          <strong className="block font-display text-xl text-ink">
            {formatPrice(event.price * (Number(tickets) || 0))}
          </strong>
        </p>
      </div>
      {error && (
        <p role="alert" className="alert">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="btn-primary" disabled={busy}>
          Confirm booking
        </button>
        <button type="button" className="btn-quiet" onClick={onClose}>
          Close
        </button>
      </div>
    </form>
  );
}

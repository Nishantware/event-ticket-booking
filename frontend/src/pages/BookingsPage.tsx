import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../api';
import { formatDateTime, formatPrice, plural } from '../format';
import type { Booking } from '../types';
import { useResource } from '../useResource';

export function BookingsPage() {
  const { data: bookings, error, reload } = useResource<Booking>('/bookings/me');

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-extrabold">My Bookings</h1>
      {error && (
        <p role="alert" className="alert">
          {error}
        </p>
      )}
      {!bookings && !error && <p className="text-mist">Loading your bookings…</p>}
      {bookings?.length === 0 && (
        <p className="text-mist">
          You have not booked anything yet.{' '}
          <Link to="/" className="font-semibold text-rani underline">
            Browse events
          </Link>
        </p>
      )}
      {bookings?.map((booking) => (
        <BookingRow key={booking.id} booking={booking} onChanged={reload} />
      ))}
    </div>
  );
}

function BookingRow({ booking, onChanged }: { booking: Booking; onChanged: () => void }) {
  const api = useApi();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');
  const cancelled = booking.status === 'cancelled';

  async function cancel() {
    try {
      await api(`/bookings/${booking.id}/cancel`, 'POST');
    } catch (cause) {
      setError((cause as Error).message);
    }
    setConfirming(false);
    onChanged();
  }

  return (
    <article className={`flex flex-col gap-3 rounded-2xl bg-white p-4 sm:flex-row sm:items-center ${cancelled ? 'opacity-70' : ''}`}>
      <div className="min-w-0 flex-1">
        <h2 className="text-xl font-bold break-words">{booking.event.name}</h2>
        <p className="text-mist">
          {booking.event.venue}, {formatDateTime(booking.event.startsAt)}
        </p>
        <p className="text-sm text-mist">Booked on {formatDateTime(booking.bookedAt)}</p>
        {error && (
          <p role="alert" className="alert mt-2">
            {error}
          </p>
        )}
      </div>
      <div className="sm:text-right">
        <p className="font-display text-2xl font-bold">{formatPrice(booking.totalPrice)}</p>
        <p className="text-sm text-mist">{plural(booking.tickets, 'ticket')}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:w-64 sm:justify-end">
        <span
          className={`rounded-full px-3 py-1 text-sm font-semibold ${cancelled ? 'bg-line text-mist' : 'bg-[#dff3ec] text-leaf'}`}
        >
          {cancelled ? 'Cancelled' : 'Confirmed'}
        </span>
        {booking.cancellable && !confirming && (
          <button type="button" className="btn-quiet" onClick={() => setConfirming(true)}>
            Cancel booking
          </button>
        )}
        {booking.cancellable && confirming && (
          <>
            <button type="button" className="btn-primary" onClick={cancel}>
              Yes, cancel it
            </button>
            <button type="button" className="btn-quiet" onClick={() => setConfirming(false)}>
              Keep it
            </button>
          </>
        )}
      </div>
    </article>
  );
}

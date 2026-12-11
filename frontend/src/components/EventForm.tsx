import { useState, type FormEvent } from 'react';
import { toLocalInput } from '../format';
import type { EventDetails } from '../types';
import { CATEGORIES } from './SearchForm';

export type EventPayload = Omit<EventDetails, 'id' | 'seatsAvailable'> & { seatsAvailable?: number };

interface Props {
  /** The event being edited; omitted when adding a new one. */
  event?: EventDetails;
  onSubmit: (payload: EventPayload) => Promise<void>;
  onCancel?: () => void;
}

export function EventForm({ event, onSubmit, onCancel }: Props) {
  const [values, setValues] = useState({
    code: event?.code ?? '',
    name: event?.name ?? '',
    venue: event?.venue ?? '',
    category: event?.category ?? '',
    startsAt: event ? toLocalInput(event.startsAt) : '',
    price: event ? String(event.price) : '',
    seatsAvailable: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const bind = (key: keyof typeof values) => ({
    className: 'input',
    required: true,
    value: values[key],
    onChange: (e: { target: { value: string } }) => setValues({ ...values, [key]: e.target.value }),
  });

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const { seatsAvailable, price, startsAt, ...text } = values;
    try {
      await onSubmit({
        ...text,
        startsAt: new Date(startsAt).toISOString(),
        price: Number(price),
        // Seats are only set on creation; afterwards "Add seats" avoids
        // overwriting bookings made while this form was open.
        ...(event ? {} : { seatsAvailable: Number(seatsAvailable) }),
      });
    } catch (cause) {
      setError((cause as Error).message);
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} aria-label={event ? 'Edit event' : 'Add event'} className="grid gap-3 rounded-2xl bg-white p-4 sm:grid-cols-2 lg:grid-cols-3">
      <h2 className="text-2xl font-bold sm:col-span-2 lg:col-span-3">{event ? `Edit ${event.name}` : 'New event'}</h2>
      <label className="field">
        Event code
        <input {...bind('code')} maxLength={30} />
      </label>
      <label className="field">
        Name
        <input {...bind('name')} maxLength={120} />
      </label>
      <label className="field">
        Venue
        <input {...bind('venue')} maxLength={120} />
      </label>
      <label className="field">
        Category
        <input {...bind('category')} list="categories" maxLength={40} />
        <datalist id="categories">
          {CATEGORIES.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </label>
      <label className="field">
        Date and time
        <input {...bind('startsAt')} type="datetime-local" />
      </label>
      <label className="field">
        Ticket price (₹)
        <input {...bind('price')} type="number" min={0} step="0.01" />
      </label>
      {!event && (
        <label className="field">
          Seats available
          <input {...bind('seatsAvailable')} type="number" min={0} step={1} />
        </label>
      )}
      {error && (
        <p role="alert" className="alert sm:col-span-2 lg:col-span-3">
          {error}
        </p>
      )}
      <div className="flex items-end gap-2">
        <button type="submit" className="btn-primary" disabled={busy}>
          {event ? 'Save changes' : 'Add event'}
        </button>
        {onCancel && (
          <button type="button" className="btn-quiet" onClick={onCancel}>
            Discard
          </button>
        )}
      </div>
    </form>
  );
}

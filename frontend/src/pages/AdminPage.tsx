import { useState, type FormEvent } from 'react';
import { useApi } from '../api';
import { EventForm, type EventPayload } from '../components/EventForm';
import { formatDateTime, formatPrice, plural } from '../format';
import type { EventDetails } from '../types';
import { useResource } from '../useResource';

export function AdminPage() {
  const api = useApi();
  const { data: events, error, reload } = useResource<EventDetails>('/events');
  const [editing, setEditing] = useState<EventDetails>();
  const [notice, setNotice] = useState('');
  // Changing the key gives a fresh, empty form after each successful add.
  const [formKey, setFormKey] = useState(0);

  const done = (message: string) => {
    setNotice(message);
    reload();
  };

  async function save(payload: EventPayload) {
    setNotice('');
    if (editing) {
      await api(`/events/${editing.id}`, 'PUT', payload);
      setEditing(undefined);
      done(`Saved ${payload.name}.`);
    } else {
      await api('/events', 'POST', payload);
      setFormKey((k) => k + 1);
      done(`Added ${payload.name}.`);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-extrabold">Manage events</h1>
      {notice && (
        <p role="status" className="notice">
          {notice}
        </p>
      )}
      <EventForm
        key={editing?.id ?? `new-${formKey}`}
        event={editing}
        onSubmit={save}
        onCancel={editing ? () => setEditing(undefined) : undefined}
      />

      <h2 className="mt-4 text-2xl font-bold">Upcoming events</h2>
      {error && (
        <p role="alert" className="alert">
          {error}
        </p>
      )}
      {events?.length === 0 && <p className="text-mist">There are no upcoming events yet.</p>}
      <ul className="flex flex-col gap-3">
        {events?.map((event) => (
          <AdminRow
            key={event.id}
            event={event}
            onEdit={() => {
              setEditing(event);
              setNotice('');
              window.scrollTo?.({ top: 0, behavior: 'smooth' });
            }}
            onDeleted={() => {
              if (editing?.id === event.id) setEditing(undefined);
              done(`Deleted ${event.name}.`);
            }}
            onSeatsAdded={(seats) => done(`Added ${plural(seats, 'seat')} to ${event.name}.`)}
          />
        ))}
      </ul>
    </div>
  );
}

interface RowProps {
  event: EventDetails;
  onEdit: () => void;
  onDeleted: () => void;
  onSeatsAdded: (seats: number) => void;
}

function AdminRow({ event, onEdit, onDeleted, onSeatsAdded }: RowProps) {
  const api = useApi();
  const [seats, setSeats] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');

  async function run(action: () => Promise<void>) {
    setError('');
    try {
      await action();
    } catch (cause) {
      setError((cause as Error).message);
    }
  }

  const addSeats = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      await api(`/events/${event.id}/add-seats`, 'POST', { seats: Number(seats) });
      setSeats('');
      onSeatsAdded(Number(seats));
    });
  };

  const remove = () =>
    run(async () => {
      await api(`/events/${event.id}`, 'DELETE');
      onDeleted();
    });

  return (
    <li className="flex flex-col gap-3 rounded-2xl bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg font-bold break-words">{event.name}</h3>
          <p className="text-sm text-mist">
            {event.code}, {event.venue}, {formatDateTime(event.startsAt)}
          </p>
          <p className="text-sm font-semibold">
            {formatPrice(event.price)} with {plural(event.seatsAvailable, 'seat')} available
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <form onSubmit={addSeats} className="flex items-end gap-2">
            <label className="field w-28">
              Seats to add
              <input className="input" type="number" min={1} step={1} required value={seats} onChange={(e) => setSeats(e.target.value)} />
            </label>
            <button type="submit" className="btn-quiet">
              Add seats
            </button>
          </form>
          <button type="button" className="btn-quiet" onClick={onEdit}>
            Edit
          </button>
          {!confirming && (
            <button type="button" className="btn-quiet text-rani" onClick={() => setConfirming(true)}>
              Delete
            </button>
          )}
        </div>
      </div>
      {confirming && (
        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
          <p className="mr-auto text-sm">Deleting also cancels every booking for this event.</p>
          <button type="button" className="btn-primary" onClick={remove}>
            Yes, delete it
          </button>
          <button type="button" className="btn-quiet" onClick={() => setConfirming(false)}>
            Keep it
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="alert">
          {error}
        </p>
      )}
    </li>
  );
}

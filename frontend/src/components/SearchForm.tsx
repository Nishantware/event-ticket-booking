import { useState, type FormEvent } from 'react';

export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

const EMPTY = { name: '', venue: '', category: '', dateFrom: '', dateTo: '', minPrice: '', maxPrice: '' };
type Filters = typeof EMPTY;

/** Turns the form into a query string, sending whole days in the viewer's timezone. */
function toQuery(filters: Filters): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (!value) continue;
    if (key === 'dateFrom') params.set(key, new Date(`${value}T00:00:00`).toISOString());
    else if (key === 'dateTo') params.set(key, new Date(`${value}T23:59:59.999`).toISOString());
    else params.set(key, value);
  }
  return params.toString();
}

interface Props {
  categories: string[];
  onSearch: (query: string) => void;
}

export function SearchForm({ categories, onSearch }: Props) {
  const [filters, setFilters] = useState<Filters>(EMPTY);

  const bind = (key: keyof Filters) => ({
    className: 'input',
    value: filters[key],
    onChange: (e: { target: { value: string } }) => setFilters({ ...filters, [key]: e.target.value }),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    onSearch(toQuery(filters));
  }

  return (
    <form onSubmit={submit} aria-label="Search events" className="grid grid-cols-2 gap-3 rounded-2xl bg-white p-4 md:grid-cols-4">
      <label className="field">
        Event name
        <input {...bind('name')} />
      </label>
      <label className="field">
        Venue
        <input {...bind('venue')} />
      </label>
      <label className="field">
        Category
        <select {...bind('category')}>
          <option value="">Any</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Lowest price
        <input {...bind('minPrice')} type="number" min={0} step="any" />
      </label>
      <label className="field">
        Highest price
        <input {...bind('maxPrice')} type="number" min={0} step="any" />
      </label>
      <label className="field">
        From date
        <input {...bind('dateFrom')} type="date" />
      </label>
      <label className="field">
        To date
        <input {...bind('dateTo')} type="date" />
      </label>
      <div className="col-span-2 flex items-end gap-2 md:col-span-1">
        <button type="submit" className="btn-primary flex-1">
          Search
        </button>
        <button
          type="button"
          className="btn-quiet whitespace-nowrap"
          onClick={() => {
            setFilters(EMPTY);
            onSearch('');
          }}
        >
          Clear filters
        </button>
      </div>
    </form>
  );
}

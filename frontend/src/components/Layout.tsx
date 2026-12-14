import { Link, NavLink, Outlet } from 'react-router-dom';
import { useSession } from '../session';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-1.5 font-semibold ${isActive ? 'bg-marigold text-ink' : 'text-white/85 hover:text-white'}`;

export function Layout() {
  const { session, signOut } = useSession();

  return (
    <>
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link to="/" className="font-display text-2xl font-extrabold text-marigold">
            Turnstile
          </Link>          <nav className="flex flex-wrap gap-1">
            <NavLink to="/" end className={navClass}>
              Events
            </NavLink>
            <NavLink to="/bookings" className={navClass}>
              My Bookings
            </NavLink>
            {session?.user.role === 'admin' && (
              <NavLink to="/admin" className={navClass}>
                Manage events
              </NavLink>
            )}
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="text-white/75">{session?.user.name}</span>
            <button type="button" onClick={signOut} className="rounded-md border border-white/30 px-3 py-1.5 font-semibold hover:border-white">
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </>
  );
}

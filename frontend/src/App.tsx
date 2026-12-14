import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AdminPage } from './pages/AdminPage';
import { AuthPage } from './pages/AuthPage';
import { BookingsPage } from './pages/BookingsPage';
import { EventsPage } from './pages/EventsPage';
import { SessionProvider, useSession } from './session';
import { ToastProvider } from './toast';

/** Route guard. The server enforces permissions; this only keeps the UI honest. */
function Guard({ allow, redirectTo }: { allow: boolean; redirectTo: string }) {
  return allow ? <Outlet /> : <Navigate to={redirectTo} replace />;
}

function AppRoutes() {
  const { session } = useSession();

  return (
    <Routes>
      <Route element={<Guard allow={!session} redirectTo="/" />}>
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/register" element={<AuthPage key="register" mode="register" />} />
      </Route>
      <Route element={<Guard allow={!!session} redirectTo="/login" />}>
        <Route element={<Layout />}>
          <Route path="/" element={<EventsPage />} />
          <Route path="/bookings" element={<BookingsPage />} />
          <Route element={<Guard allow={session?.user.role === 'admin'} redirectTo="/" />}>
            <Route path="/admin" element={<AdminPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export function App() {
  return (
    <SessionProvider>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </SessionProvider>
  );
}
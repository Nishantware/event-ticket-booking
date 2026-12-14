import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { request } from '../api';
import { useSession } from '../session';
import { useToast } from '../toast';
import type { Session } from '../types';

/** Login and registration share a layout; registration asks for more details. */
export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { signIn } = useSession();
  const toast = useToast();
    const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const registering = mode === 'register';

  const bind = (key: keyof typeof values) => ({
    className: 'input',
    required: true,
    value: values[key],
    onChange: (e: { target: { value: string } }) => setValues({ ...values, [key]: e.target.value }),
  });

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    const { name, email, password, confirm } = values;
    if (registering && password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setBusy(true);
    try {
      const body = registering ? { name, email, password } : { email, password };
      const session = await request<Session>(`/auth/${mode}`, { method: 'POST', body });
            if (registering) {
        // New users sign in themselves, so the account is confirmed before first use.
        toast('Registration successful. Please log in');
        navigate('/login');
      } else {
        signIn(session);
      }
    } catch (cause) {
      setError((cause as Error).message);
      setBusy(false);
    }
  }

  const passwordType = showPassword ? 'text' : 'password';

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <section className="flex flex-col justify-center gap-4 bg-ink px-6 py-10 text-white md:px-12">
        <p className="font-display text-3xl font-extrabold text-marigold">Turnstile</p>
        <p className="max-w-md font-display text-4xl font-bold leading-tight md:text-6xl">
          Your seat for the next big night.
        </p>
        <p className="max-w-sm text-white/75">Concerts, conferences, matches and theatre, booked in a few taps.</p>
      </section>

      <section className="flex items-center justify-center px-4 py-10">
        <form onSubmit={submit} className="flex w-full max-w-sm flex-col gap-4">
          <h1 className="text-3xl font-extrabold">{registering ? 'Create your account' : 'Log in'}</h1>
          {registering && (
            <label className="field">
              Name
              <input {...bind('name')} autoComplete="name" maxLength={80} />
            </label>
          )}
          <label className="field">
            Email
            <input {...bind('email')} type="email" autoComplete="email" />
          </label>
          <label className="field">
            Password
            <input
              {...bind('password')}
              type={passwordType}
              autoComplete={registering ? 'new-password' : 'current-password'}
              minLength={registering ? 8 : undefined}
              aria-describedby={registering ? 'password-hint' : undefined}
            />
          </label>
          {registering && (
            <>
              <p id="password-hint" className="-mt-2 text-sm text-mist">
                At least 8 characters.
              </p>
              <label className="field">
                Confirm password
                <input {...bind('confirm')} type={passwordType} autoComplete="new-password" />
              </label>
            </>
          )}
          <label className="flex items-center gap-2 text-sm text-mist">
            <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
            Show password
          </label>
          {error && (
            <p role="alert" className="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn-primary" disabled={busy}>
            {registering ? 'Create account' : 'Log in'}
          </button>
          <p className="text-sm text-mist">
            {registering ? 'Already registered?' : 'New here?'}{' '}
            <Link to={registering ? '/login' : '/register'} className="font-semibold text-rani underline">
              {registering ? 'Log in instead' : 'Create an account'}
            </Link>
          </p>
        </form>
      </section>
    </div>
  );
}
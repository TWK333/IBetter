'use client';
import { useState, type FormEvent } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';

export default function AccountForm({ register, google }: { register: boolean; google: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      if (register) {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(fields),
        });
        if (!response.ok) {
          setError((await response.json()).error?.message ?? 'Could not create your account.');
          return;
        }
      }
      const result = await signIn('credentials', {
        email: fields.email,
        password: fields.password,
        redirect: false,
      });
      if (!result?.ok || result.error) {
        if (register) router.replace('/login');
        else setError('Check your email and password and try again.');
        return;
      }
      router.replace('/');
      router.refresh();
    } catch {
      setError('Could not connect. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <form onSubmit={submit} className="space-y-5">
        {register && (
          <label className="account-field">
            Name
            <input name="name" autoComplete="name" required maxLength={100} />
          </label>
        )}
        <label className="account-field">
          Email address
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
          />
        </label>
        <div className="relative">
          <label className="account-field">
            Password
            <input
              name="password"
              type={visible ? 'text' : 'password'}
              autoComplete={register ? 'new-password' : 'current-password'}
              placeholder={register ? 'At least 8 characters' : 'Enter your password'}
              required
              minLength={register ? 8 : undefined}
            />
          </label>
          <button
            type="button"
            aria-label={visible ? 'Hide password' : 'Show password'}
            onClick={() => setVisible(!visible)}
            className="absolute bottom-0 right-0 grid h-12 w-12 place-items-center text-ibi-ink-muted hover:text-ibi-primary"
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {error && (
          <p role="alert" className="text-sm text-ibi-func-overdue">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-ibi-primary text-[15px] font-bold text-white transition-colors hover:bg-ibi-primary-deep disabled:opacity-60"
        >
          {busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}
          <ArrowRight size={17} />
        </button>
      </form>
      {google && (
        <>
          <div className="my-6 flex items-center gap-4 text-sm text-ibi-ink-muted">
            <hr className="flex-1 border-ibi-line" />
            or
            <hr className="flex-1 border-ibi-line" />
          </div>
          <button
            type="button"
            onClick={() => signIn('google', { callbackUrl: '/' })}
            className="flex h-12 w-full items-center justify-center gap-3 rounded-[10px] border border-ibi-line-strong text-sm font-semibold hover:bg-ibi-bg-soft"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Continue with Google
          </button>
        </>
      )}
    </div>
  );
}

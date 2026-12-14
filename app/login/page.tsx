import type { Metadata } from 'next';

import LoginForm from './_components/LoginForm';

export const metadata: Metadata = {
  title: 'Sign In',
};

const LoginPage = (): JSX.Element => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ibi-bg-soft px-4">
      <div className="w-full max-w-[420px]">
        {/* Branding */}
        <div className="mb-8 text-center">
          <h1 className="font-serif text-4xl font-bold tracking-tight text-ibi-ink-black">
            IBetter
          </h1>
          <p className="mt-2 text-sm text-ibi-ink-muted">
            Sign in to manage your invoices
          </p>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
          <LoginForm />
        </div>

        {/* Footer link */}
        <p className="mt-6 text-center text-sm text-ibi-ink-muted">
          Don&apos;t have an account?{' '}
          <a href="/register" className="font-medium text-ibi-primary hover:underline">
            Create one
          </a>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;

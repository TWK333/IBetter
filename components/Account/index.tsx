import Link from 'next/link';
import Brand from '@/components/Brand';
import AccountForm from './AccountForm';

export default function Account({ register = false }: { register?: boolean }) {
  return (
    <main className="grid min-h-dvh bg-white lg:grid-cols-2 lg:p-5">
      <section className="flex flex-col px-6 py-8 sm:px-12 lg:py-6">
        <div>
          <Brand />
        </div>
        <div className="mx-auto flex w-full max-w-[388px] flex-1 flex-col justify-center py-10">
          <h1 className="text-[38px] font-extrabold leading-tight tracking-[-.045em]">
            {register ? 'Create an account' : 'Welcome back'}
          </h1>
          <p className="mb-8 mt-2 text-[15px] text-ibi-ink-muted">
            {register
              ? 'Start creating and tracking your invoices.'
              : 'Sign in to manage your invoices.'}
          </p>
          <AccountForm
            register={register}
            google={!!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)}
          />
          <p className="mt-7 text-center text-sm text-ibi-ink-muted">
            {register ? 'Already have an account?' : 'New to IBetter?'}{' '}
            <Link
              className="font-bold text-ibi-primary hover:underline"
              href={register ? '/login' : '/register'}
            >
              {register ? 'Sign in' : 'Create an account'}
            </Link>
          </p>
        </div>
      </section>
      <div
        className="hidden rounded-[22px] bg-[url('/penang.svg')] bg-cover bg-center lg:block"
        aria-hidden="true"
      />
    </main>
  );
}

import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';

const NotFoundPage = (): JSX.Element => {
  return (
    <main className="not-found-container relative flex min-h-[70vh] items-center">
      <section className="container grid items-center gap-16 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="animate-ibi-fade-up">
          <p className="text-eyebrow uppercase text-ibi-ink-muted">404 · Lost in the ledger</p>
          <h1 className="mt-6 font-serif text-display-xl font-semibold text-ibi-ink-black">
            Nothing <span className="ibi-text-gradient">filed under</span> that address.
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-ibi-ink-gray">
            The page you tried to open has either moved or never existed in this studio. Let us
            point you back to familiar ground.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-5">
            <Link
              href="/"
              className="group inline-flex items-center gap-2 rounded-full bg-ibi-gradient-primary px-6 py-3 text-sm font-semibold text-white shadow-ibi-cta transition-all duration-500 ease-ibi-emphasized hover:-translate-y-[1px] hover:bg-ibi-gradient-primary-hover hover:shadow-ibi-cta-hover"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Dashboard
            </Link>
            <Link
              href="/invoices"
              className="ibi-underline-reveal text-sm font-medium text-ibi-ink-black"
            >
              Browse the library
            </Link>
          </div>
        </div>

        <aside
          className="animate-ibi-fade-up rounded-[28px] border border-ibi-line bg-ibi-bg-white p-10 shadow-ibi-card"
          style={{ animationDelay: '120ms' }}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ibi-bg-tint text-ibi-primary">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="mt-8 text-eyebrow uppercase text-ibi-ink-muted">Hint</p>
          <p className="mt-2 font-serif text-2xl font-semibold text-ibi-ink-black">
            Pages live under `/invoices`, `/invoice/generator` and the API under `/api/*`.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-ibi-ink-gray">
            Typed routes are enabled — so tomorrow a missing route will surface as a TS error before
            it ever ships.
          </p>
        </aside>
      </section>
    </main>
  );
};

export default NotFoundPage;

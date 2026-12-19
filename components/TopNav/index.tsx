'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { useSession, signOut } from 'next-auth/react';
import Brand from '@/components/Brand';
import { TOP_NAV_ITEMS } from './_config';
import { isTopNavItemActive } from './_util';

export default function TopNav() {
  const pathname = usePathname();
  const { data } = useSession();
  if (pathname === '/login' || pathname === '/register') return null;
  return (
    <header className="sticky top-0 z-40 border-b border-ibi-line bg-white">
      <div className="container flex flex-wrap items-center justify-between gap-x-12">
        <Link href="/" className="flex h-16 items-center sm:h-[72px]">
          <Brand />
        </Link>
        <nav
          aria-label="Primary"
          className="order-last flex w-full gap-7 sm:order-none sm:w-auto sm:flex-1"
        >
          {TOP_NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              data-button-id={item.buttonId}
              aria-current={isTopNavItemActive(item, pathname) ? 'page' : undefined}
              className="flex h-11 items-center border-b-[3px] border-transparent text-sm font-semibold text-ibi-ink-muted hover:text-ibi-primary aria-[current=page]:border-ibi-primary aria-[current=page]:text-ibi-primary sm:h-[72px]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        {data?.user && (
          <div className="flex items-center gap-3">
            <span
              className="grid h-9 w-9 place-items-center rounded-full bg-ibi-bg-tint text-sm font-bold text-ibi-primary-deep"
              title={data.user.email ?? ''}
            >
              {(data.user.name || data.user.email)?.[0]?.toUpperCase()}
            </span>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="flex h-11 items-center justify-center gap-2 text-sm text-ibi-ink-muted hover:text-ibi-primary"
              aria-label="Sign out"
            >
              <LogOut size={17} />
              <span className="hidden md:inline">Sign out</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

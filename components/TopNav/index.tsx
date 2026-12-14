'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, LogOut, Menu, X } from 'lucide-react';
import { useSession, signOut } from 'next-auth/react';

import { cn } from '@/lib/cn';

import { TOP_NAV_BRAND, TOP_NAV_CTA } from './_config';
import { useTopNav } from './_hooks';
import { isTopNavItemActive } from './_util';
import type { TopNavProps } from './type';

/** Height: 72px → used by pages as `pt-[72px]`. */
const TopNav = ({ className }: TopNavProps): JSX.Element => {
  const { items, pathname, isScrolled } = useTopNav();
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const { data: session } = useSession();

  const userInitial = session?.user?.name?.charAt(0)?.toUpperCase() || session?.user?.email?.charAt(0)?.toUpperCase() || '?';

  return (
    <>
      <header
        data-scrolled={isScrolled}
        className={cn(
          'ibi-top-nav fixed inset-x-0 top-0 z-40 flex h-[72px] items-center',
          'transition-all duration-500 ease-ibi-emphasized',
          'bg-ibi-bg-white/70 backdrop-blur-md',
          'border-b border-transparent',
          isScrolled && 'bg-ibi-bg-white/85 border-ibi-line shadow-ibi-nav',
          className,
        )}
      >
        <div className="container flex w-full items-center justify-between gap-4 sm:gap-8">
          {/* Brand */}
          <Link
            href="/"
            className="ibi-top-nav__brand group flex items-baseline gap-3"
            aria-label={`${TOP_NAV_BRAND.primary}${TOP_NAV_BRAND.rest} — ${TOP_NAV_BRAND.tagline}`}
          >
            <span className="font-serif text-[28px] font-semibold leading-none tracking-serif">
              <span className="ibi-text-gradient">{TOP_NAV_BRAND.primary}</span>
              <span className="text-ibi-ink-black">{TOP_NAV_BRAND.rest}</span>
            </span>
            <span className="hidden text-eyebrow uppercase text-ibi-ink-muted md:inline-block">
              MY · Beta
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="ibi-top-nav__menu hidden items-center gap-10 md:flex" aria-label="Primary">
            {items.map((item) => {
              const active = isTopNavItemActive(item, pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-active={active}
                  data-button-id={item.buttonId}
                  className={cn(
                    'ibi-underline-reveal relative text-sm font-medium',
                    'transition-colors duration-300',
                    active ? 'text-ibi-ink-black' : 'text-ibi-ink-gray hover:text-ibi-ink-black',
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            {/* User menu or CTA */}
            {session?.user ? (
              <div className="hidden items-center gap-3 sm:flex">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ibi-gradient-primary text-sm font-semibold text-white">
                  {userInitial}
                </div>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: '/login' })}
                  className="flex items-center gap-1.5 rounded-full border border-gray-200 px-3 py-2 text-xs font-medium text-ibi-ink-gray transition-colors hover:bg-gray-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </div>
            ) : (
              <Link
                href={TOP_NAV_CTA.href}
                data-button-id={TOP_NAV_CTA.buttonId}
                className={cn(
                  'ibi-top-nav__cta group hidden items-center gap-2 rounded-full sm:inline-flex',
                  'bg-ibi-gradient-primary px-5 py-2.5 text-sm font-semibold text-white',
                  'shadow-ibi-cta transition-all duration-500 ease-ibi-emphasized',
                  'hover:-translate-y-[1px] hover:bg-ibi-gradient-primary-hover hover:shadow-ibi-cta-hover',
                  'focus-visible:ring-ibi-primary/40 focus-visible:outline-none focus-visible:ring-2',
                  'focus-visible:ring-offset-2 focus-visible:ring-offset-ibi-bg-white',
                )}
              >
                <span>{TOP_NAV_CTA.label}</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-[1px] group-hover:translate-x-[1px]"
                  aria-hidden="true"
                />
              </Link>
            )}

            {/* Mobile hamburger — 44×44 tap target */}
            <button
              type="button"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="ibi-top-nav__hamburger flex h-11 w-11 items-center justify-center rounded-full text-ibi-ink-black transition-colors duration-300 hover:bg-ibi-bg-soft md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile nav overlay */}
      {mobileOpen ? (
        <div
          className="ibi-top-nav__mobile fixed inset-0 z-[39] bg-ibi-bg-white/95 pt-[72px] backdrop-blur-lg md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <nav className="container flex flex-col gap-2 py-6" aria-label="Mobile primary">
            {items.map((item) => {
              const active = isTopNavItemActive(item, pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-active={active}
                  data-button-id={item.buttonId}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex h-12 items-center rounded-2xl px-5 font-serif text-lg font-semibold transition-colors duration-300',
                    active
                      ? 'bg-ibi-bg-tint text-ibi-ink-black'
                      : 'text-ibi-ink-gray hover:bg-ibi-bg-soft hover:text-ibi-ink-black',
                  )}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="mt-4 h-px w-full bg-ibi-line" />

            <Link
              href={TOP_NAV_CTA.href}
              data-button-id={TOP_NAV_CTA.buttonId}
              onClick={() => setMobileOpen(false)}
              className="mt-4 flex h-12 items-center justify-center gap-2 rounded-full bg-ibi-gradient-primary text-sm font-semibold text-white shadow-ibi-cta"
            >
              <span>{TOP_NAV_CTA.label}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            {session?.user && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  signOut({ callbackUrl: '/login' });
                }}
                className="mt-3 flex h-12 items-center justify-center gap-2 rounded-full border border-gray-200 text-sm font-medium text-ibi-ink-gray"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            )}
          </nav>
        </div>
      ) : null}
    </>
  );
};

export default TopNav;

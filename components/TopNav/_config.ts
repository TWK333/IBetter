import type { TopNavItem } from './type';

/** Analytics: TopNav lives on every page; pageId is supplied by host page. */
export const TOP_NAV_NAMESPACE = 'top_nav' as const;

export const TOP_NAV_ITEMS: readonly TopNavItem[] = [
  {
    label: 'Dashboard',
    href: '/',
    match: (pathname): boolean => pathname === '/',
    buttonId: '1100101001',
  },
  {
    label: 'Invoices',
    href: '/invoices',
    match: (pathname): boolean => pathname.startsWith('/invoices'),
    buttonId: '1100101002',
  },
  {
    label: 'Editor',
    href: '/invoice/generator',
    match: (pathname): boolean => pathname.startsWith('/invoice/'),
    buttonId: '1100101003',
  },
] as const;

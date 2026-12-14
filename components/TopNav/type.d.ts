import type { Route } from 'next';

export interface TopNavItem {
  /** Visible label. */
  readonly label: string;
  /** Type-safe route target. */
  readonly href: Route;
  /** Optional matcher — defaults to exact `href` matching. */
  readonly match?: (pathname: string) => boolean;
  /** Analytics buttonId (10 digits, 1-3-2 scheme + 3-digit suffix). */
  readonly buttonId: string;
}

export interface TopNavProps {
  /** Extra classes to compose with the root element. */
  className?: string;
}

import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { JetBrains_Mono, PT_Sans, Playfair_Display } from 'next/font/google';

import TopNav from '@/components/TopNav';
import ToastHost from '@/components/Toast';
import AuthProvider from '@/components/AuthProvider';
import { cn } from '@/lib/cn';

import './globals.css';

/* -------------------------------------------------------------------------- */
/* Fonts — loaded once, piped into CSS variables consumed by Tailwind theme   */
/* -------------------------------------------------------------------------- */

const fontSerif = Playfair_Display({
  subsets: ['latin'],
  display: 'swap',
  variable: '--ibi-font-serif',
  weight: ['400', '500', '600', '700', '800'],
});

const fontSans = PT_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--ibi-font-sans',
  weight: ['400', '700'],
});

const fontMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--ibi-font-mono',
  weight: ['400', '500', '600'],
});

/* -------------------------------------------------------------------------- */
/* Metadata                                                                   */
/* -------------------------------------------------------------------------- */

export const metadata: Metadata = {
  title: {
    default: 'IBetter — Invoices, refined.',
    template: '%s · IBetter',
  },
  description:
    'Malaysian invoice automation. Capture seller, buyer and line items through conversation or form, preview instantly, and export to PDF.',
  applicationName: 'IBetter',
  authors: [{ name: 'IBetter' }],
  keywords: ['invoice', 'malaysia', 'SST', 'LHDN', 'PDF export', 'react-pdf', 'next.js'],
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
  width: 'device-width',
  initialScale: 1,
};

/* -------------------------------------------------------------------------- */
/* Root Layout                                                                */
/* -------------------------------------------------------------------------- */

interface RootLayoutProps {
  children: ReactNode;
}

const RootLayout = ({ children }: RootLayoutProps): JSX.Element => {
  return (
    <html
      lang="en-MY"
      className={cn(fontSerif.variable, fontSans.variable, fontMono.variable)}
      suppressHydrationWarning
    >
      <body className="min-h-dvh bg-ibi-bg-white font-sans text-ibi-ink-black antialiased">
        <AuthProvider>
          <TopNav />
          <main className="ibi-app-shell pt-[72px]">{children}</main>
          <ToastHost />
        </AuthProvider>
      </body>
    </html>
  );
};

export default RootLayout;

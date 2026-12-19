import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/manrope/index.css';
import '@fontsource-variable/dm-sans/index.css';

import TopNav from '@/components/TopNav';
import ToastHost from '@/components/Toast';
import AuthProvider from '@/components/AuthProvider';

import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Dashboard · IBetter',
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
    <html lang="en-MY">
      <body className="min-h-dvh bg-ibi-bg-soft font-sans text-ibi-ink-black antialiased">
        <AuthProvider>
          <TopNav />
          {children}
          <ToastHost />
        </AuthProvider>
      </body>
    </html>
  );
};

export default RootLayout;

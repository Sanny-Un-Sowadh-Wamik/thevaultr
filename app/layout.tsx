import type { Metadata, Viewport } from 'next';
import './globals.css';
import { VaultrProvider } from '@/lib/store';

export const metadata: Metadata = {
  title: 'Vaultr — Smart finance, rewarded',
  description:
    'Australian personal finance tracking. Sync 200+ banks, budget, earn coins by watching ads, and redeem for a free Premium month or gift cards.',
  applicationName: 'Vaultr',
  authors: [{ name: 'Vaultr' }],
  keywords: ['finance', 'budgeting', 'cashback', 'rewards', 'Australia', 'open banking'],
};

export const viewport: Viewport = {
  themeColor: '#131313',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <VaultrProvider>{children}</VaultrProvider>
      </body>
    </html>
  );
}

import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Affiliate AI Video Studio',
  description: 'Free-first web app starter for Shopee and TikTok affiliate video workflow.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}

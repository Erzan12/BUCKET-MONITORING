import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FleetBucket — Maritime Bucket Monitoring & Vessel Assignment System',
  description:
    'Maritime Command Deck for high-accuracy cargo bucket tracking, single-location vessel assignment, and immutable movement audit trails.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans text-sm leading-relaxed">{children}</body>
    </html>
  );
}

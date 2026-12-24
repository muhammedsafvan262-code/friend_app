import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Friends Connect — Social Audio, Events & Celebrity Platform',
  description:
    'Connect with random friends over audio, discover location-based events & book tickets, call verified celebrities, and reach 24/7 customer care.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased selection:bg-indigo-500 selection:text-white">{children}</body>
    </html>
  );
}

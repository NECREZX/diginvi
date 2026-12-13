import type { Metadata } from 'next';
import { DM_Sans } from 'next/font/google';
import './globals.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Diginvi — Create. Personalize. Celebrate.',
  description: 'Diginvi — Digital Invitation Platform.',
  openGraph: {
    title: 'Diginvi — Create. Personalize. Celebrate.',
    description: 'Diginvi — Digital Invitation Platform.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Diginvi — Create. Personalize. Celebrate.',
    description: 'Diginvi — Digital Invitation Platform.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dmSans.variable} ${dmSans.className}`}>
      <body
        suppressHydrationWarning
        className="font-sans bg-[#FFFFFF] text-[#1C1917] antialiased selection:bg-[#8B6D52]/20 selection:text-[#1C1917]"
      >
        {children}
      </body>
    </html>
  );
}

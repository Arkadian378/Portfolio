import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { bio } from '@/data/research';
import './globals.css';

const sans = Inter({ variable: '--font-inter', subsets: ['latin'] });
const mono = JetBrains_Mono({ variable: '--font-jetbrains', subsets: ['latin'] });

export const metadata: Metadata = {
  title: `${bio.name} — ${bio.role}`,
  description: bio.tagline,
};

export const viewport: Viewport = {
  themeColor: '#05050A',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} h-full antialiased`}>
      <body className="min-h-full bg-cyber-bg text-slate-100">{children}</body>
    </html>
  );
}

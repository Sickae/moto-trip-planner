import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ClerkProvider } from '@clerk/nextjs';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Moto — Motorcycle Trip Planner',
  description: 'Plan motorcycle trips with moto-optimized routing, elevation profiles, and GPX export.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      appearance={{
        variables: { colorBackground: '#0f172a', colorInputBackground: '#1e293b', colorText: '#f1f5f9', colorPrimary: '#f97316' },
      }}
    >
      <html lang="en" className="dark">
        <body className={`${inter.variable} font-sans antialiased bg-slate-950 text-slate-100`}>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}

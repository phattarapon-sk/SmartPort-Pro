import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { QueryProvider } from '@/components/shared/QueryProvider';
import { ThemeWrapper } from '@/components/shared/ThemeWrapper';
import { Toaster } from 'sonner';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'SmartPort Pro - AI Market Intelligence',
  description: 'AI-Powered Portfolio Tracking & Market Analysis for Modern Investors',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th" className={`${inter.variable}`}>
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning>
        <QueryProvider>
          <ThemeWrapper>
            {children}
            <Toaster position="top-right" richColors={false} closeButton expand={true} />
          </ThemeWrapper>
        </QueryProvider>
      </body>
    </html>
  );
}

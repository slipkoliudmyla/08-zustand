import type { Metadata } from 'next';
import { Roboto } from 'next/font/google';
import { pageMetadata, siteUrl } from '@/lib/metadata';
import type { ReactNode } from 'react';
import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import TanStackProvider from '@/components/TanStackProvider/TanStackProvider';
import 'modern-normalize/modern-normalize.css';
import './globals.css';

const roboto = Roboto({
  weight: ['400', '500', '700'],
  variable: '--font-roboto',
  display: 'swap',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  ...pageMetadata('NoteHub', 'Search, organize, and manage your notes.', '/'),
};

export default function RootLayout({
  children,
  modal,
}: {
  children: ReactNode;
  modal: ReactNode;
}) {
  return (
    <html lang="en">
      <body className={roboto.variable}>
        <TanStackProvider>
          <Header />
          <div className="siteContent">{children}</div>
          <Footer />
          {modal}
        </TanStackProvider>
      </body>
    </html>
  );
}

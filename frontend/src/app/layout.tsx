import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'AspectBioForge — Patient-Owned Health Data on Stellar',
  description:
    'Federated AI & Swarm Learning with blockchain-based patient data ownership and automated royalties.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body>
        <Providers>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <footer className="border-t border-slate-800 py-6 text-center text-slate-500 text-sm">
              © 2025 AspectBioForge · Built on{' '}
              <a
                href="https://stellar.org"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-400 hover:text-brand-300 transition-colors"
              >
                Stellar
              </a>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}

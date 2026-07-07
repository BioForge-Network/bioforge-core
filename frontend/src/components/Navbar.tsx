'use client';

import Link from 'next/link';
import { useWallet } from '@/context/WalletContext';
import { Dna, Menu, X } from 'lucide-react';
import { useState } from 'react';

export function Navbar() {
  const { address, isConnected, isConnecting, connect, disconnect } = useWallet();
  const [menuOpen, setMenuOpen] = useState(false);

  const shortAddress = address
    ? `${address.slice(0, 5)}…${address.slice(-5)}`
    : null;

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/mint', label: 'Mint Data NFT' },
    { href: '/models', label: 'AI Models' },
  ];

  return (
    <nav className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center group-hover:bg-brand-500 transition-colors">
              <Dna className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-white text-lg hidden sm:block">
              Aspect<span className="text-brand-400">BioForge</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-slate-400 hover:text-white transition-colors text-sm font-medium"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Wallet Button */}
          <div className="hidden md:flex items-center gap-3">
            {isConnected && address ? (
              <div className="flex items-center gap-3">
                <span className="badge badge-green">{shortAddress}</span>
                <button onClick={disconnect} className="btn-secondary text-sm py-2 px-4">
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                onClick={connect}
                disabled={isConnecting}
                className="btn-primary text-sm py-2 px-4"
              >
                {isConnecting ? 'Connecting…' : 'Connect Freighter'}
              </button>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden text-slate-400 hover:text-white"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-950 px-4 py-4 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block text-slate-300 hover:text-white py-2 text-sm"
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2">
            {isConnected && address ? (
              <div className="space-y-2">
                <p className="text-xs text-slate-500 font-mono">{address}</p>
                <button onClick={disconnect} className="btn-secondary w-full text-sm">
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                onClick={connect}
                disabled={isConnecting}
                className="btn-primary w-full text-sm"
              >
                {isConnecting ? 'Connecting…' : 'Connect Freighter'}
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

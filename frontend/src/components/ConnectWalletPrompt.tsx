'use client';

import { useWallet } from '@/context/WalletContext';
import { Wallet, ExternalLink } from 'lucide-react';

export function ConnectWalletPrompt() {
  const { connect, isConnecting, error } = useWallet();

  return (
    <div className="max-w-md mx-auto px-4 py-24 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto mb-6">
        <Wallet className="w-8 h-8 text-brand-400" />
      </div>
      <h2 className="text-2xl font-bold text-white mb-3">Connect Your Wallet</h2>
      <p className="text-slate-400 mb-8 leading-relaxed">
        Connect your Freighter wallet to access your patient dashboard and manage
        your health data NFT on Stellar.
      </p>

      {error && (
        <div className="bg-red-950/50 border border-red-800 rounded-xl p-3 mb-4 text-red-300 text-sm">
          {error}
        </div>
      )}

      <button onClick={connect} disabled={isConnecting} className="btn-primary w-full mb-4">
        {isConnecting ? 'Connecting…' : 'Connect Freighter'}
      </button>

      <a
        href="https://freighter.app"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-300 text-sm transition-colors"
      >
        Don&apos;t have Freighter? Get it here <ExternalLink className="w-3 h-3" />
      </a>
    </div>
  );
}

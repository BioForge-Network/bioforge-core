'use client';

import Link from 'next/link';
import { ArrowRight, Shield, Cpu, Coins } from 'lucide-react';

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-brand-900/20 via-stellar-dark to-stellar-dark pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-brand-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 badge badge-green mb-6 text-sm">
          <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
          Live on Stellar Testnet
        </div>

        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight tracking-tight mb-6">
          Your Health Data.
          <br />
          <span className="text-brand-400">Your Royalties.</span>
        </h1>

        <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          AspectBioForge uses federated AI swarm learning to train medical models
          without ever moving your data — and pays you automatically when your
          data powers a breakthrough.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/mint" className="btn-primary flex items-center gap-2 justify-center">
            Tokenize My Data <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/models" className="btn-secondary flex items-center gap-2 justify-center">
            Explore AI Models
          </Link>
        </div>

        {/* Feature pills */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
          {[
            {
              icon: Shield,
              title: 'Privacy-First',
              desc: 'Your raw EHR data never leaves your device or hospital',
              color: 'text-brand-400',
            },
            {
              icon: Cpu,
              title: 'Swarm Learning',
              desc: 'Federated AI trains across thousands of nodes simultaneously',
              color: 'text-blue-400',
            },
            {
              icon: Coins,
              title: 'Automatic Royalties',
              desc: 'Smart contracts route payments to contributors instantly',
              color: 'text-purple-400',
            },
          ].map(({ icon: Icon, title, desc, color }) => (
            <div key={title} className="card text-left">
              <Icon className={`w-6 h-6 ${color} mb-3`} />
              <h3 className="font-semibold text-white mb-1">{title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

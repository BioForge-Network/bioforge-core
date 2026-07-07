'use client';

import { useQuery } from '@tanstack/react-query';
import { getTotalPatients, getTotalRounds, getTotalDistributions } from '@/lib/api';
import { Users, BrainCircuit, CircleDollarSign } from 'lucide-react';

export function StatsBar() {
  const { data: patients } = useQuery({
    queryKey: ['totalPatients'],
    queryFn: getTotalPatients,
  });

  const { data: rounds } = useQuery({
    queryKey: ['totalRounds'],
    queryFn: getTotalRounds,
  });

  const { data: distributions } = useQuery({
    queryKey: ['totalDistributions'],
    queryFn: getTotalDistributions,
  });

  const stats = [
    {
      icon: Users,
      label: 'Registered Patients',
      value: patients?.totalSupply ?? '—',
      color: 'text-brand-400',
    },
    {
      icon: BrainCircuit,
      label: 'Training Rounds',
      value: rounds?.totalRounds ?? '—',
      color: 'text-blue-400',
    },
    {
      icon: CircleDollarSign,
      label: 'Royalty Distributions',
      value: distributions?.totalDistributions ?? '—',
      color: 'text-purple-400',
    },
  ];

  return (
    <section className="border-y border-slate-800 bg-slate-900/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {stats.map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center flex-shrink-0">
                <Icon className={`w-6 h-6 ${color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{String(value)}</p>
                <p className="text-slate-400 text-sm">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

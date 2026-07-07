'use client';

import { useQuery } from '@tanstack/react-query';
import { getTotalRounds, getModelRound } from '@/lib/api';
import { BrainCircuit, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export function FeaturedModels() {
  const { data: roundsData } = useQuery({
    queryKey: ['totalRounds'],
    queryFn: getTotalRounds,
  });

  const totalRounds = Number(roundsData?.totalRounds ?? 0);

  // Fetch last 3 rounds
  const roundIds = Array.from(
    { length: Math.min(3, totalRounds) },
    (_, i) => totalRounds - i
  ).filter((id) => id > 0);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-white">Latest AI Models</h2>
          <p className="text-slate-400 text-sm mt-1">
            Recent federated learning rounds recorded on Stellar
          </p>
        </div>
        <Link
          href="/models"
          className="flex items-center gap-1 text-brand-400 hover:text-brand-300 text-sm font-medium transition-colors"
        >
          View all <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {roundIds.length === 0 ? (
        <div className="card text-center py-12">
          <BrainCircuit className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400">No model rounds recorded yet.</p>
          <p className="text-slate-500 text-sm mt-1">
            Models will appear here as federated training rounds complete.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {roundIds.map((id) => (
            <ModelRoundCard key={id} roundId={id} />
          ))}
        </div>
      )}
    </section>
  );
}

function ModelRoundCard({ roundId }: { roundId: number }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['modelRound', roundId],
    queryFn: () => getModelRound(roundId),
  });

  if (isLoading) {
    return (
      <div className="card animate-pulse">
        <div className="h-4 bg-slate-700 rounded w-3/4 mb-3" />
        <div className="h-3 bg-slate-800 rounded w-1/2 mb-2" />
        <div className="h-3 bg-slate-800 rounded w-2/3" />
      </div>
    );
  }

  if (error || !data?.round) {
    return null;
  }

  const round = data.round;

  return (
    <Link href={`/models?round=${roundId}`} className="card hover:border-brand-800 transition-colors cursor-pointer">
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-lg bg-blue-950 flex items-center justify-center">
          <BrainCircuit className="w-5 h-5 text-blue-400" />
        </div>
        <span className={`badge ${round.licensed ? 'badge-purple' : 'badge-blue'}`}>
          {round.licensed ? 'Licensed' : 'Active'}
        </span>
      </div>
      <h3 className="font-semibold text-white mb-1 truncate">
        {round.model_name ?? `Model Round #${roundId}`}
      </h3>
      <p className="text-slate-400 text-sm">
        Round #{roundId} · {round.participant_count ?? 0} contributors
      </p>
    </Link>
  );
}

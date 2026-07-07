'use client';

import { useQuery } from '@tanstack/react-query';
import { getTotalRounds, getModelRound } from '@/lib/api';
import { BrainCircuit, Users, Hash, Calendar } from 'lucide-react';
import { clsx } from 'clsx';

export function ModelExplorer() {
  const { data: roundsData, isLoading } = useQuery({
    queryKey: ['totalRounds'],
    queryFn: getTotalRounds,
  });

  const totalRounds = Number(roundsData?.totalRounds ?? 0);
  const roundIds = Array.from({ length: totalRounds }, (_, i) => totalRounds - i).filter(
    (id) => id > 0
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">AI Model Registry</h1>
        <p className="text-slate-400">
          All federated learning rounds anchored on Stellar — transparent, immutable, auditable.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card animate-pulse h-24" />
          ))}
        </div>
      ) : roundIds.length === 0 ? (
        <div className="card text-center py-16">
          <BrainCircuit className="w-14 h-14 text-slate-700 mx-auto mb-4" />
          <p className="text-slate-400 text-lg font-medium">No model rounds yet</p>
          <p className="text-slate-500 text-sm mt-2">
            Federated learning rounds will appear here once training begins.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {roundIds.map((id) => (
            <ModelRoundRow key={id} roundId={id} />
          ))}
        </div>
      )}
    </div>
  );
}

function ModelRoundRow({ roundId }: { roundId: number }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['modelRound', roundId],
    queryFn: () => getModelRound(roundId),
  });

  if (isLoading) {
    return <div className="card animate-pulse h-20" />;
  }

  if (error || !data?.round) return null;

  const round = data.round;
  const date = round.recorded_at
    ? new Date(Number(round.recorded_at) * 1000).toLocaleDateString()
    : '—';

  return (
    <div className="card hover:border-slate-700 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-blue-950 flex items-center justify-center flex-shrink-0">
          <BrainCircuit className="w-6 h-6 text-blue-400" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-white font-semibold">
              {round.model_name ?? `Round #${roundId}`}
            </span>
            <span
              className={clsx(
                'badge text-xs',
                round.licensed ? 'badge-purple' : 'badge-blue'
              )}
            >
              {round.licensed ? 'Licensed' : 'Active'}
            </span>
          </div>
          <div className="flex flex-wrap gap-4 text-slate-400 text-sm">
            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5" />
              {round.participant_count ?? 0} contributors
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {date}
            </span>
            <span className="flex items-center gap-1 font-mono text-xs">
              <Hash className="w-3.5 h-3.5" />
              Round #{roundId}
            </span>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs text-slate-500 mb-1">IPFS CID</p>
          <p className="font-mono text-xs text-slate-400 truncate max-w-[160px]">
            {round.weights_ipfs_cid ?? '—'}
          </p>
        </div>
      </div>
    </div>
  );
}

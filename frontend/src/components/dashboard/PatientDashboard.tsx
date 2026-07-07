'use client';

import { useQuery } from '@tanstack/react-query';
import { getPatientToken, getPatientEarnings } from '@/lib/api';
import { Coins, FileText, ShieldCheck, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { clsx } from 'clsx';

interface Props {
  address: string;
}

export function PatientDashboard({ address }: Props) {
  const {
    data: tokenData,
    isLoading: tokenLoading,
    error: tokenError,
  } = useQuery({
    queryKey: ['patientToken', address],
    queryFn: () => getPatientToken(address),
    retry: false,
  });

  const { data: earningsData, isLoading: earningsLoading } = useQuery({
    queryKey: ['patientEarnings', address],
    queryFn: () => getPatientEarnings(address),
    retry: false,
  });

  const shortAddr = `${address.slice(0, 6)}…${address.slice(-6)}`;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Patient Dashboard</h1>
        <p className="text-slate-400 mt-1 font-mono text-sm">{shortAddr}</p>
      </div>

      {/* Earnings Card */}
      <div className="card mb-6 bg-gradient-to-br from-brand-950/60 to-slate-900/60 border-brand-900">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-slate-400 text-sm mb-1">Total Royalties Earned</p>
            {earningsLoading ? (
              <div className="h-8 w-32 bg-slate-800 animate-pulse rounded" />
            ) : (
              <p className="text-4xl font-bold text-brand-400">
                {earningsData?.earningsXLM ?? '0.0000000'}{' '}
                <span className="text-xl text-slate-400">XLM</span>
              </p>
            )}
          </div>
          <div className="w-14 h-14 rounded-2xl bg-brand-900/50 flex items-center justify-center">
            <Coins className="w-7 h-7 text-brand-400" />
          </div>
        </div>
      </div>

      {/* NFT Status */}
      <div className="card mb-6">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-400" />
          Health Data NFT
        </h2>

        {tokenLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-4 bg-slate-800 animate-pulse rounded w-3/4" />
            ))}
          </div>
        ) : tokenError ? (
          <div className="flex items-start gap-3 p-4 bg-amber-950/30 border border-amber-900 rounded-xl">
            <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-amber-300 font-medium">No Health Data NFT found</p>
              <p className="text-amber-400/70 text-sm mt-1">
                You haven&apos;t tokenized your health data yet.
              </p>
              <Link href="/mint" className="btn-primary text-sm py-2 px-4 inline-flex mt-3">
                Mint Health Data NFT
              </Link>
            </div>
          </div>
        ) : tokenData?.token ? (
          <div className="space-y-3">
            <DataRow label="Token ID" value={`#${tokenData.tokenId}`} />
            <DataRow
              label="Profile Hash"
              value={
                <span className="font-mono text-xs break-all">
                  {tokenData.token.profile_hash}
                </span>
              }
            />
            <DataRow label="IPFS CID" value={tokenData.token.ipfs_cid} mono />
            <DataRow
              label="AI Training Consent"
              value={
                <span
                  className={clsx(
                    'badge',
                    tokenData.token.ai_consent ? 'badge-green' : 'bg-slate-800 text-slate-400'
                  )}
                >
                  {tokenData.token.ai_consent ? '✓ Consented' : '✗ Not consented'}
                </span>
              }
            />
            <DataRow
              label="Minted At"
              value={new Date(Number(tokenData.token.minted_at) * 1000).toLocaleString()}
            />
          </div>
        ) : null}
      </div>

      {/* Privacy Notice */}
      <div className="card border-brand-900/50">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-brand-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-white font-medium text-sm">Your data stays private</p>
            <p className="text-slate-400 text-sm mt-1 leading-relaxed">
              Only a cryptographic hash of your anonymized profile is stored on-chain.
              Your raw health records never leave your device or hospital system.
              Federated AI models train locally and only share encrypted weight updates.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function DataRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 py-2 border-b border-slate-800 last:border-0">
      <span className="text-slate-400 text-sm w-40 flex-shrink-0">{label}</span>
      <span className={clsx('text-white text-sm', mono && 'font-mono break-all')}>
        {value}
      </span>
    </div>
  );
}

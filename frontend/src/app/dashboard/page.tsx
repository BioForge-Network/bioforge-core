'use client';

import { useWallet } from '@/context/WalletContext';
import { PatientDashboard } from '@/components/dashboard/PatientDashboard';
import { ConnectWalletPrompt } from '@/components/ConnectWalletPrompt';

export default function DashboardPage() {
  const { address, isConnected } = useWallet();

  if (!isConnected || !address) {
    return <ConnectWalletPrompt />;
  }

  return <PatientDashboard address={address} />;
}

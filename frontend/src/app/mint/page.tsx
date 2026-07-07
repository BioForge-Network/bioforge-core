'use client';

import { useWallet } from '@/context/WalletContext';
import { MintHealthNFT } from '@/components/mint/MintHealthNFT';
import { ConnectWalletPrompt } from '@/components/ConnectWalletPrompt';

export default function MintPage() {
  const { isConnected } = useWallet();

  if (!isConnected) {
    return <ConnectWalletPrompt />;
  }

  return <MintHealthNFT />;
}

'use client';

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from 'react';
import {
  isConnected,
  requestAccess,
  getAddress,
  signTransaction,
  isAllowed,
} from '@stellar/freighter-api';

interface WalletContextType {
  address: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  signTx: (xdr: string, network: string) => Promise<string>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check if already connected on mount
  useEffect(() => {
    (async () => {
      try {
        const connResult = await isConnected();
        const allowed = await isAllowed();
        if (connResult.isConnected && allowed) {
          const addrResult = await getAddress();
          if (addrResult.address) {
            setAddress(addrResult.address);
            setConnected(true);
          }
        }
      } catch {
        // Freighter not installed — silently ignore
      }
    })();
  }, []);

  const connect = useCallback(async () => {
    setIsConnecting(true);
    setError(null);
    try {
      const connResult = await isConnected();
      if (!connResult.isConnected) {
        throw new Error(
          'Freighter wallet not found. Please install the Freighter browser extension.'
        );
      }

      // Request access (prompts user to approve if not already allowed)
      const accessResult = await requestAccess();
      if (accessResult.error) {
        throw new Error(accessResult.error);
      }

      const addrResult = await getAddress();
      if (addrResult.error) {
        throw new Error(addrResult.error);
      }

      setAddress(addrResult.address);
      setConnected(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAddress(null);
    setConnected(false);
  }, []);

  const signTx = useCallback(
    async (xdr: string, network: string): Promise<string> => {
      const result = await signTransaction(xdr, {
        networkPassphrase: network,
      });
      if (result.error) throw new Error(result.error);
      return result.signedTxXdr;
    },
    []
  );

  return (
    <WalletContext.Provider
      value={{
        address,
        isConnected: connected,
        isConnecting,
        error,
        connect,
        disconnect,
        signTx,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet(): WalletContextType {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used inside WalletProvider');
  return ctx;
}

'use client';

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from 'react';
import {
  getPublicKey,
  isConnected as freighterIsConnected,
  signTransaction,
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
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check if already connected on mount
  useEffect(() => {
    (async () => {
      try {
        const connected = await freighterIsConnected();
        if (connected) {
          const pubKey = await getPublicKey();
          setAddress(pubKey);
          setIsConnected(true);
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
      const connected = await freighterIsConnected();
      if (!connected) {
        throw new Error(
          'Freighter wallet not found. Please install the Freighter browser extension.'
        );
      }
      const pubKey = await getPublicKey();
      setAddress(pubKey);
      setIsConnected(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAddress(null);
    setIsConnected(false);
  }, []);

  const signTx = useCallback(
    async (xdr: string, network: string): Promise<string> => {
      const result = await signTransaction(xdr, { network });
      return result;
    },
    []
  );

  return (
    <WalletContext.Provider
      value={{ address, isConnected, isConnecting, error, connect, disconnect, signTx }}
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

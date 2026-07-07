'use client';

import { useState } from 'react';
import { useWallet } from '@/context/WalletContext';
import {
  buildContractCallTx,
  submitSignedTx,
  getContractIds,
  nativeToScVal,
  Address,
  xdr,
} from '@/lib/stellar';
import { CheckCircle, Upload, AlertCircle, Info } from 'lucide-react';

type Step = 'form' | 'signing' | 'submitting' | 'success' | 'error';

export function MintHealthNFT() {
  const { address, signTx } = useWallet();
  const [step, setStep] = useState<Step>('form');
  const [errorMsg, setErrorMsg] = useState('');
  const [tokenId, setTokenId] = useState<string | null>(null);

  // Form state
  const [ipfsCid, setIpfsCid] = useState('');
  const [profileHashHex, setProfileHashHex] = useState('');
  const [aiConsent, setAiConsent] = useState(true);

  const handleMint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address) return;

    // Basic validation
    if (profileHashHex.length !== 64) {
      setErrorMsg('Profile hash must be a 64-character hex string (SHA-256).');
      return;
    }
    if (!ipfsCid.trim()) {
      setErrorMsg('IPFS CID is required.');
      return;
    }

    setErrorMsg('');
    setStep('signing');

    try {
      const { healthDataNft } = getContractIds();
      if (!healthDataNft) throw new Error('HealthDataNFT contract not configured.');

      const hashBytes = Buffer.from(profileHashHex, 'hex');
      const args: xdr.ScVal[] = [
        new Address(address).toScVal(),
        xdr.ScVal.scvBytes(hashBytes),
        nativeToScVal(ipfsCid.trim(), { type: 'string' }),
        nativeToScVal(aiConsent, { type: 'bool' }),
      ];

      // Build unsigned transaction
      const unsignedXdr = await buildContractCallTx(
        healthDataNft,
        'mint',
        args,
        address
      );

      // Ask Freighter to sign
      const signedXdr = await signTx(unsignedXdr, 'Test SDF Network ; September 2015');

      setStep('submitting');

      // Submit to Stellar
      const result = await submitSignedTx(signedXdr);
      setTokenId(String(result));
      setStep('success');
    } catch (err) {
      setErrorMsg((err as Error).message);
      setStep('error');
    }
  };

  if (step === 'success') {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-brand-900/50 flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-9 h-9 text-brand-400" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-3">NFT Minted!</h2>
        <p className="text-slate-400 mb-2">
          Your Health Data NFT has been minted on Stellar testnet.
        </p>
        {tokenId && (
          <p className="badge badge-green mx-auto w-fit mb-6">Token ID #{tokenId}</p>
        )}
        <a href="/dashboard" className="btn-primary inline-block">
          View Dashboard
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Mint Health Data NFT</h1>
        <p className="text-slate-400">
          Tokenize your anonymized health profile as a Real-World Asset on Stellar.
        </p>
      </div>

      {/* Info box */}
      <div className="card border-blue-900/50 mb-6">
        <div className="flex gap-3">
          <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-slate-300 space-y-1">
            <p className="font-medium text-white">What gets stored on-chain?</p>
            <p className="text-slate-400">
              Only a SHA-256 hash of your anonymized profile and an IPFS CID.
              No personal health data is ever written to the blockchain.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleMint} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Profile Hash (SHA-256, hex)
          </label>
          <input
            type="text"
            className="input font-mono text-sm"
            placeholder="e.g. a1b2c3d4…  (64 hex characters)"
            value={profileHashHex}
            onChange={(e) => setProfileHashHex(e.target.value.toLowerCase().trim())}
            maxLength={64}
            required
          />
          <p className="text-slate-500 text-xs mt-1">
            Compute this off-chain: SHA-256 of your anonymized health record JSON.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            IPFS CID (encrypted data bundle)
          </label>
          <input
            type="text"
            className="input font-mono text-sm"
            placeholder="e.g. QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco"
            value={ipfsCid}
            onChange={(e) => setIpfsCid(e.target.value.trim())}
            required
          />
          <p className="text-slate-500 text-xs mt-1">
            Upload your encrypted data to IPFS first, then paste the CID here.
          </p>
        </div>

        <div className="flex items-start gap-3 p-4 bg-slate-800/50 rounded-xl">
          <input
            id="consent"
            type="checkbox"
            checked={aiConsent}
            onChange={(e) => setAiConsent(e.target.checked)}
            className="mt-1 w-4 h-4 accent-brand-500 cursor-pointer"
          />
          <label htmlFor="consent" className="text-slate-300 text-sm cursor-pointer leading-relaxed">
            <span className="font-medium text-white">I consent to AI training</span>
            <br />
            Allow my anonymized data to contribute to federated AI model training.
            I understand I will receive royalties when models I contributed to are licensed.
          </label>
        </div>

        {(step === 'error' || errorMsg) && (
          <div className="flex gap-3 p-4 bg-red-950/30 border border-red-900 rounded-xl">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-red-300 text-sm">{errorMsg}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={step === 'signing' || step === 'submitting'}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          <Upload className="w-4 h-4" />
          {step === 'signing'
            ? 'Waiting for Freighter signature…'
            : step === 'submitting'
            ? 'Submitting to Stellar…'
            : 'Mint Health Data NFT'}
        </button>
      </form>
    </div>
  );
}

import {
  Contract,
  Keypair,
  Networks,
  rpc as SorobanRpc,
  TransactionBuilder,
  BASE_FEE,
  xdr,
  nativeToScVal,
  Address,
  scValToNative,
} from '@stellar/stellar-sdk';

// ─── Network Config ───────────────────────────────────────────────────────────

export const NETWORK_PASSPHRASE =
  process.env.STELLAR_NETWORK_PASSPHRASE ?? Networks.TESTNET;

export const RPC_URL =
  process.env.STELLAR_RPC_URL ?? 'https://soroban-testnet.stellar.org';

export const server = new SorobanRpc.Server(RPC_URL, { allowHttp: false });

// ─── Admin Keypair ────────────────────────────────────────────────────────────

export function getAdminKeypair(): Keypair {
  const secret = process.env.ADMIN_SECRET_KEY;
  if (!secret) throw new Error('ADMIN_SECRET_KEY not set in environment');
  return Keypair.fromSecret(secret);
}

// ─── Contract IDs ─────────────────────────────────────────────────────────────

export function getContractIds() {
  return {
    healthDataNft: process.env.HEALTH_DATA_NFT_CONTRACT_ID ?? '',
    modelRegistry: process.env.MODEL_REGISTRY_CONTRACT_ID ?? '',
    royaltyDistributor: process.env.ROYALTY_DISTRIBUTOR_CONTRACT_ID ?? '',
  };
}

// ─── Generic Contract Invocation Helper ───────────────────────────────────────

/**
 * Build, simulate, sign, and submit a Soroban contract call transaction.
 */
export async function invokeContract(
  contractId: string,
  method: string,
  args: xdr.ScVal[],
  signerKeypair: Keypair
): Promise<xdr.ScVal> {
  const account = await server.getAccount(signerKeypair.publicKey());

  const contract = new Contract(contractId);

  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build();

  // Simulate to get the footprint / resource fees
  const simResult = await server.simulateTransaction(tx);
  if (SorobanRpc.Api.isSimulationError(simResult)) {
    throw new Error(`Simulation failed: ${simResult.error}`);
  }

  const preparedTx = SorobanRpc.assembleTransaction(tx, simResult).build();
  preparedTx.sign(signerKeypair);

  const sendResult = await server.sendTransaction(preparedTx);
  if (sendResult.status === 'ERROR') {
    throw new Error(`Transaction failed: ${JSON.stringify(sendResult)}`);
  }

  // Poll for result
  let getResult = await server.getTransaction(sendResult.hash);
  let attempts = 0;
  while (
    getResult.status === SorobanRpc.Api.GetTransactionStatus.NOT_FOUND &&
    attempts < 20
  ) {
    await new Promise((r) => setTimeout(r, 1500));
    getResult = await server.getTransaction(sendResult.hash);
    attempts++;
  }

  if (getResult.status !== SorobanRpc.Api.GetTransactionStatus.SUCCESS) {
    throw new Error(`Transaction did not succeed: ${getResult.status}`);
  }

  return (getResult as SorobanRpc.Api.GetSuccessfulTransactionResponse).returnValue ?? xdr.ScVal.scvVoid();
}

// ─── Read-only simulation (no signing) ────────────────────────────────────────

export async function simulateContractCall(
  contractId: string,
  method: string,
  args: xdr.ScVal[],
  callerPublicKey?: string
): Promise<unknown> {
  const pubKey =
    callerPublicKey ??
    (process.env.ADMIN_PUBLIC_KEY ?? '');

  if (!pubKey) throw new Error('No public key available for simulation');

  const account = await server.getAccount(pubKey);
  const contract = new Contract(contractId);

  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build();

  const simResult = await server.simulateTransaction(tx);
  if (SorobanRpc.Api.isSimulationError(simResult)) {
    throw new Error(`Simulation failed: ${simResult.error}`);
  }

  const val = (simResult as SorobanRpc.Api.SimulateTransactionSuccessResponse)
    .result?.retval;
  return val ? scValToNative(val) : null;
}

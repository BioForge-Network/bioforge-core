/**
 * Client-side Stellar / Soroban utilities.
 * Heavy operations (signing, submitting) are done here using Freighter.
 */

import {
  Contract,
  Networks,
  rpc as SorobanRpc,
  TransactionBuilder,
  BASE_FEE,
  xdr,
  nativeToScVal,
  Address,
  Keypair,
} from '@stellar/stellar-sdk';

const RPC_URL =
  process.env.NEXT_PUBLIC_STELLAR_RPC_URL ??
  'https://soroban-testnet.stellar.org';

export const NETWORK_PASSPHRASE = Networks.TESTNET;

export const rpcServer = new SorobanRpc.Server(RPC_URL, { allowHttp: false });

export function getContractIds() {
  return {
    healthDataNft:
      process.env.NEXT_PUBLIC_HEALTH_DATA_NFT_CONTRACT_ID ?? '',
    modelRegistry:
      process.env.NEXT_PUBLIC_MODEL_REGISTRY_CONTRACT_ID ?? '',
    royaltyDistributor:
      process.env.NEXT_PUBLIC_ROYALTY_DISTRIBUTOR_CONTRACT_ID ?? '',
  };
}

/**
 * Build an unsigned Soroban contract call transaction (XDR string).
 * The XDR is then passed to Freighter for signing.
 */
export async function buildContractCallTx(
  contractId: string,
  method: string,
  args: xdr.ScVal[],
  callerPublicKey: string
): Promise<string> {
  const account = await rpcServer.getAccount(callerPublicKey);
  const contract = new Contract(contractId);

  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build();

  const simResult = await rpcServer.simulateTransaction(tx);
  if (SorobanRpc.Api.isSimulationError(simResult)) {
    throw new Error(`Simulation failed: ${simResult.error}`);
  }

  const preparedTx = SorobanRpc.assembleTransaction(tx, simResult).build();
  return preparedTx.toXDR();
}

/**
 * Submit a signed XDR transaction and wait for result.
 */
export async function submitSignedTx(signedXdr: string): Promise<unknown> {
  const tx = TransactionBuilder.fromXDR(signedXdr, NETWORK_PASSPHRASE);
  const sendResult = await rpcServer.sendTransaction(tx);

  if (sendResult.status === 'ERROR') {
    throw new Error(`Transaction failed: ${JSON.stringify(sendResult)}`);
  }

  let result = await rpcServer.getTransaction(sendResult.hash);
  let attempts = 0;
  while (
    result.status === SorobanRpc.Api.GetTransactionStatus.NOT_FOUND &&
    attempts < 20
  ) {
    await new Promise((r) => setTimeout(r, 1500));
    result = await rpcServer.getTransaction(sendResult.hash);
    attempts++;
  }

  if (result.status !== SorobanRpc.Api.GetTransactionStatus.SUCCESS) {
    throw new Error(`Transaction did not succeed: ${result.status}`);
  }

  return (result as SorobanRpc.Api.GetSuccessfulTransactionResponse).returnValue;
}

export { nativeToScVal, Address, xdr, NETWORK_PASSPHRASE as TESTNET_PASSPHRASE };

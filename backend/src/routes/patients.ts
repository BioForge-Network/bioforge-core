/**
 * /api/patients
 *
 * Endpoints for patient health data NFT management.
 * Minting is done via the frontend (patient signs with Freighter),
 * so these endpoints are primarily for reads and admin tasks.
 */

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { nativeToScVal, Address, xdr } from '@stellar/stellar-sdk';
import {
  simulateContractCall,
  invokeContract,
  getContractIds,
  getAdminKeypair,
} from '../config/stellar';

const router = Router();

// ─── GET /api/patients/:address/token ────────────────────────────────────────

router.get('/:address/token', async (req: Request, res: Response) => {
  try {
    const { address } = req.params;
    const { healthDataNft } = getContractIds();

    const tokenId = await simulateContractCall(
      healthDataNft,
      'get_patient_token_id',
      [new Address(address).toScVal()],
      address
    );

    const token = await simulateContractCall(
      healthDataNft,
      'get_token',
      [nativeToScVal(tokenId, { type: 'u64' })],
      address
    );

    res.json({ tokenId, token });
  } catch (err) {
    res.status(404).json({ error: (err as Error).message });
  }
});

// ─── GET /api/patients/supply ────────────────────────────────────────────────

router.get('/supply/total', async (_req: Request, res: Response) => {
  try {
    const { healthDataNft } = getContractIds();
    const supply = await simulateContractCall(
      healthDataNft,
      'total_supply',
      [],
      undefined
    );
    res.json({ totalSupply: supply });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// ─── GET /api/patients/:address/earnings ─────────────────────────────────────

router.get('/:address/earnings', async (req: Request, res: Response) => {
  try {
    const { address } = req.params;
    const { royaltyDistributor } = getContractIds();

    const earnings = await simulateContractCall(
      royaltyDistributor,
      'get_patient_earnings',
      [new Address(address).toScVal()],
      address
    );

    // Convert stroops to XLM
    const stroops = Number(earnings ?? 0);
    res.json({
      address,
      earningsStroops: stroops,
      earningsXLM: (stroops / 10_000_000).toFixed(7),
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;

/**
 * /api/royalties
 *
 * Endpoints for royalty distribution queries.
 */

import { Router, Request, Response } from 'express';
import { nativeToScVal, Address } from '@stellar/stellar-sdk';
import { simulateContractCall, getContractIds } from '../config/stellar';

const router = Router();

// ─── GET /api/royalties/distributions/total ───────────────────────────────────

router.get('/distributions/total', async (_req: Request, res: Response) => {
  try {
    const { royaltyDistributor } = getContractIds();
    const total = await simulateContractCall(
      royaltyDistributor,
      'total_distributions',
      []
    );
    res.json({ totalDistributions: total });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// ─── GET /api/royalties/distributions/:distId ─────────────────────────────────

router.get('/distributions/:distId', async (req: Request, res: Response) => {
  try {
    const distId = Number(req.params.distId);
    const { royaltyDistributor } = getContractIds();

    const distribution = await simulateContractCall(
      royaltyDistributor,
      'get_distribution',
      [nativeToScVal(distId, { type: 'u64' })]
    );

    res.json({ distribution });
  } catch (err) {
    res.status(404).json({ error: (err as Error).message });
  }
});

export default router;

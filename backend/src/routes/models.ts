/**
 * /api/models
 *
 * Endpoints for querying AI model registry records.
 */

import { Router, Request, Response } from 'express';
import { nativeToScVal } from '@stellar/stellar-sdk';
import { simulateContractCall, getContractIds } from '../config/stellar';

const router = Router();

// ─── GET /api/models/rounds/total ────────────────────────────────────────────

router.get('/rounds/total', async (_req: Request, res: Response) => {
  try {
    const { modelRegistry } = getContractIds();
    const total = await simulateContractCall(modelRegistry, 'total_rounds', []);
    res.json({ totalRounds: total });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// ─── GET /api/models/rounds/:roundId ─────────────────────────────────────────

router.get('/rounds/:roundId', async (req: Request, res: Response) => {
  try {
    const roundId = Number(req.params.roundId);
    const { modelRegistry } = getContractIds();

    const round = await simulateContractCall(
      modelRegistry,
      'get_round',
      [nativeToScVal(roundId, { type: 'u64' })]
    );

    res.json({ round });
  } catch (err) {
    res.status(404).json({ error: (err as Error).message });
  }
});

// ─── GET /api/models/rounds/:roundId/contributors ────────────────────────────

router.get(
  '/rounds/:roundId/contributors',
  async (req: Request, res: Response) => {
    try {
      const roundId = Number(req.params.roundId);
      const { modelRegistry } = getContractIds();

      const contributors = await simulateContractCall(
        modelRegistry,
        'get_contributors',
        [nativeToScVal(roundId, { type: 'u64' })]
      );

      res.json({ roundId, contributors });
    } catch (err) {
      res.status(404).json({ error: (err as Error).message });
    }
  }
);

export default router;

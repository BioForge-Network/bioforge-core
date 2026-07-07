import { Router } from 'express';
import { server, getContractIds } from '../config/stellar';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    // Ping the Stellar RPC
    const health = await server.getHealth();
    res.json({
      status: 'ok',
      stellar: health,
      contracts: getContractIds(),
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(503).json({
      status: 'degraded',
      error: (err as Error).message,
    });
  }
});

export default router;

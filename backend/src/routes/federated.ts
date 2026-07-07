/**
 * /api/federated
 *
 * Federated Learning Coordinator endpoints.
 *
 * Flow:
 *   1. Hospitals/devices POST /submit-weights  — submit local model weight updates
 *   2. Once enough updates are collected, coordinator POSTs /aggregate
 *      — performs federated averaging and records the aggregated model on-chain
 */

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import {
  nativeToScVal,
  xdr,
  Address,
  nativeToScVal as n,
} from '@stellar/stellar-sdk';
import {
  invokeContract,
  getContractIds,
  getAdminKeypair,
} from '../config/stellar';

const router = Router();

// ─── In-memory store for pending weight submissions ──────────────────────────
// In production, replace with a database (e.g., PostgreSQL or Redis)

interface WeightSubmission {
  id: string;
  nodeId: string;
  modelName: string;
  weightsHash: string;   // SHA-256 of the local weight update
  weightsCid: string;    // IPFS CID of the encrypted weights
  tokenId: number;       // Contributing patient token ID
  submittedAt: string;
}

const pendingSubmissions: Map<string, WeightSubmission[]> = new Map();

// ─── Schema Validation ────────────────────────────────────────────────────────

const submitWeightsSchema = z.object({
  modelName: z.string().min(1).max(100),
  nodeId: z.string().min(1),       // hospital / device ID
  weightsHash: z.string().length(64), // hex SHA-256
  weightsCid: z.string().min(1),   // IPFS CID
  tokenId: z.number().int().positive(), // patient token ID
});

const aggregateSchema = z.object({
  modelName: z.string().min(1),
  aggregatedWeightsHash: z.string().length(64),
  aggregatedWeightsCid: z.string().min(1),
});

// ─── POST /api/federated/submit-weights ───────────────────────────────────────

router.post('/submit-weights', async (req: Request, res: Response) => {
  try {
    const body = submitWeightsSchema.parse(req.body);
    const { modelName } = body;

    const submission: WeightSubmission = {
      id: uuidv4(),
      nodeId: body.nodeId,
      modelName,
      weightsHash: body.weightsHash,
      weightsCid: body.weightsCid,
      tokenId: body.tokenId,
      submittedAt: new Date().toISOString(),
    };

    if (!pendingSubmissions.has(modelName)) {
      pendingSubmissions.set(modelName, []);
    }
    pendingSubmissions.get(modelName)!.push(submission);

    const count = pendingSubmissions.get(modelName)!.length;
    console.log(
      `[Federated] Weight submission received for ${modelName} (${count} total)`
    );

    res.status(201).json({
      message: 'Weight submission received',
      submissionId: submission.id,
      pendingCount: count,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors });
    }
    res.status(500).json({ error: (err as Error).message });
  }
});

// ─── GET /api/federated/pending/:modelName ────────────────────────────────────

router.get('/pending/:modelName', (req: Request, res: Response) => {
  const { modelName } = req.params;
  const submissions = pendingSubmissions.get(modelName) ?? [];
  res.json({
    modelName,
    pendingCount: submissions.length,
    submissions: submissions.map((s) => ({
      id: s.id,
      nodeId: s.nodeId,
      tokenId: s.tokenId,
      submittedAt: s.submittedAt,
    })),
  });
});

// ─── POST /api/federated/aggregate ───────────────────────────────────────────
//
// After the coordinator performs federated averaging off-chain,
// it calls this endpoint to record the aggregated model on-chain.

router.post('/aggregate', async (req: Request, res: Response) => {
  try {
    const body = aggregateSchema.parse(req.body);
    const { modelName } = body;

    const submissions = pendingSubmissions.get(modelName) ?? [];
    if (submissions.length === 0) {
      return res.status(400).json({ error: 'No pending submissions for this model' });
    }

    const tokenIds = submissions.map((s) => s.tokenId);
    const participantCount = submissions.length;

    const { modelRegistry } = getContractIds();
    const adminKeypair = getAdminKeypair();

    // Convert weights hash (hex string) to 32-byte array
    const hashBytes = Buffer.from(body.aggregatedWeightsHash, 'hex');
    if (hashBytes.length !== 32) {
      return res.status(400).json({ error: 'weights hash must be 32 bytes (64 hex chars)' });
    }

    const args: xdr.ScVal[] = [
      new Address(adminKeypair.publicKey()).toScVal(),
      xdr.ScVal.scvBytes(hashBytes),
      nativeToScVal(body.aggregatedWeightsCid, { type: 'string' }),
      nativeToScVal(modelName, { type: 'string' }),
      nativeToScVal(participantCount, { type: 'u32' }),
      xdr.ScVal.scvVec(
        tokenIds.map((id) => nativeToScVal(id, { type: 'u64' }))
      ),
    ];

    const result = await invokeContract(
      modelRegistry,
      'record_round',
      args,
      adminKeypair
    );

    // Clear pending submissions for this model
    pendingSubmissions.delete(modelName);

    console.log(
      `[Federated] Round recorded on-chain for ${modelName} with ${participantCount} contributors`
    );

    res.json({
      message: 'Aggregated model recorded on-chain',
      modelName,
      participantCount,
      contributingTokenIds: tokenIds,
      onChainResult: result.toString(),
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors });
    }
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;

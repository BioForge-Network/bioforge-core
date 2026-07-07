import axios from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
});

// ─── API Functions ────────────────────────────────────────────────────────────

export async function getNetworkHealth() {
  const { data } = await api.get('/health');
  return data;
}

export async function getPatientToken(address: string) {
  const { data } = await api.get(`/api/patients/${address}/token`);
  return data;
}

export async function getPatientEarnings(address: string) {
  const { data } = await api.get(`/api/patients/${address}/earnings`);
  return data;
}

export async function getTotalPatients() {
  const { data } = await api.get('/api/patients/supply/total');
  return data;
}

export async function getTotalRounds() {
  const { data } = await api.get('/api/models/rounds/total');
  return data;
}

export async function getModelRound(roundId: number) {
  const { data } = await api.get(`/api/models/rounds/${roundId}`);
  return data;
}

export async function getTotalDistributions() {
  const { data } = await api.get('/api/royalties/distributions/total');
  return data;
}

export async function submitWeights(payload: {
  modelName: string;
  nodeId: string;
  weightsHash: string;
  weightsCid: string;
  tokenId: number;
}) {
  const { data } = await api.post('/api/federated/submit-weights', payload);
  return data;
}

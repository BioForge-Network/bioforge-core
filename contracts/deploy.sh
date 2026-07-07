#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# AspectBioForge — Deploy all Soroban contracts to Stellar Testnet
# ─────────────────────────────────────────────────────────────────────────────
# Prerequisites:
#   stellar-cli installed (cargo install --locked stellar-cli --features opt)
#   rustup target add wasm32-unknown-unknown
#   stellar keys generate --global alice --network testnet
#   stellar keys fund alice --network testnet
# ─────────────────────────────────────────────────────────────────────────────

set -e

NETWORK="testnet"
IDENTITY="alice"

echo ""
echo "╔══════════════════════════════════════════════════════╗"
echo "║   AspectBioForge — Stellar Testnet Deployment        ║"
echo "╚══════════════════════════════════════════════════════╝"
echo ""

# ── 1. Build ──────────────────────────────────────────────────────────────────
echo "📦 Building contracts..."
stellar contract build
echo "✓ Build complete"
echo ""

WASM_DIR="target/wasm32-unknown-unknown/release"

# ── 2. Deploy HealthDataNFT ───────────────────────────────────────────────────
echo "🚀 Deploying HealthDataNFT..."
HEALTH_DATA_NFT_ID=$(stellar contract deploy \
  --wasm "${WASM_DIR}/health_data_nft.wasm" \
  --source "${IDENTITY}" \
  --network "${NETWORK}" 2>&1 | tail -n1)
echo "   Contract ID: ${HEALTH_DATA_NFT_ID}"

# ── 3. Initialize HealthDataNFT ───────────────────────────────────────────────
ADMIN_PUB=$(stellar keys address "${IDENTITY}")
echo "🔧 Initializing HealthDataNFT (admin: ${ADMIN_PUB})..."
stellar contract invoke \
  --id "${HEALTH_DATA_NFT_ID}" \
  --source "${IDENTITY}" \
  --network "${NETWORK}" \
  -- initialize \
  --admin "${ADMIN_PUB}"
echo "✓ HealthDataNFT initialized"
echo ""

# ── 4. Deploy ModelRegistry ───────────────────────────────────────────────────
echo "🚀 Deploying ModelRegistry..."
MODEL_REGISTRY_ID=$(stellar contract deploy \
  --wasm "${WASM_DIR}/model_registry.wasm" \
  --source "${IDENTITY}" \
  --network "${NETWORK}" 2>&1 | tail -n1)
echo "   Contract ID: ${MODEL_REGISTRY_ID}"

echo "🔧 Initializing ModelRegistry..."
stellar contract invoke \
  --id "${MODEL_REGISTRY_ID}" \
  --source "${IDENTITY}" \
  --network "${NETWORK}" \
  -- initialize \
  --admin "${ADMIN_PUB}"
echo "✓ ModelRegistry initialized"
echo ""

# ── 5. Deploy RoyaltyDistributor ──────────────────────────────────────────────
echo "🚀 Deploying RoyaltyDistributor..."
ROYALTY_DIST_ID=$(stellar contract deploy \
  --wasm "${WASM_DIR}/royalty_distributor.wasm" \
  --source "${IDENTITY}" \
  --network "${NETWORK}" 2>&1 | tail -n1)
echo "   Contract ID: ${ROYALTY_DIST_ID}"

echo "🔧 Initializing RoyaltyDistributor..."
stellar contract invoke \
  --id "${ROYALTY_DIST_ID}" \
  --source "${IDENTITY}" \
  --network "${NETWORK}" \
  -- initialize \
  --admin "${ADMIN_PUB}"
echo "✓ RoyaltyDistributor initialized"
echo ""

# ── 6. Output env vars ────────────────────────────────────────────────────────
echo "╔══════════════════════════════════════════════════════╗"
echo "║   Deployment Complete! Copy these env vars:          ║"
echo "╚══════════════════════════════════════════════════════╝"
echo ""
echo "# Backend .env"
echo "HEALTH_DATA_NFT_CONTRACT_ID=${HEALTH_DATA_NFT_ID}"
echo "MODEL_REGISTRY_CONTRACT_ID=${MODEL_REGISTRY_ID}"
echo "ROYALTY_DISTRIBUTOR_CONTRACT_ID=${ROYALTY_DIST_ID}"
echo "ADMIN_PUBLIC_KEY=${ADMIN_PUB}"
echo ""
echo "# Frontend .env.local"
echo "NEXT_PUBLIC_HEALTH_DATA_NFT_CONTRACT_ID=${HEALTH_DATA_NFT_ID}"
echo "NEXT_PUBLIC_MODEL_REGISTRY_CONTRACT_ID=${MODEL_REGISTRY_ID}"
echo "NEXT_PUBLIC_ROYALTY_DISTRIBUTOR_CONTRACT_ID=${ROYALTY_DIST_ID}"
echo ""
echo "🌐 View on Stellar Explorer:"
echo "   https://stellar.expert/explorer/testnet/contract/${HEALTH_DATA_NFT_ID}"
echo "   https://stellar.expert/explorer/testnet/contract/${MODEL_REGISTRY_ID}"
echo "   https://stellar.expert/explorer/testnet/contract/${ROYALTY_DIST_ID}"

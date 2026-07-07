# Contributing to AspectBioForge

Thank you for your interest in contributing to AspectBioForge — a privacy-preserving, patient-owned health data protocol built on Stellar.

---

## Project Structure

```
aspectbioforge/
├── contracts/          # Soroban smart contracts (Rust)
├── backend/            # Node.js + Express federated learning coordinator
└── frontend/           # Next.js patient & researcher portal
```

---

## Getting Started

### Prerequisites

| Tool | Version | Install |
|---|---|---|
| Rust | stable | [rustup.rs](https://rustup.rs) |
| Node.js | ≥ 20 | [nodejs.org](https://nodejs.org) |
| Stellar CLI | 27.x | `winget install Stellar.StellarCLI` |
| Freighter | latest | [freighter.app](https://freighter.app) |

### Setup

```bash
# 1. Clone
git clone https://github.com/BioForge-Network/bioforge-core.git
cd bioforge-core

# 2. Add wasm target
rustup target add wasm32-unknown-unknown

# 3. Install backend & frontend deps
cd backend && npm install
cd ../frontend && npm install

# 4. Copy env files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local

# 5. Run
cd backend && npm run dev        # http://localhost:4000
cd frontend && npm run dev       # http://localhost:3000
```

---

## Smart Contracts

Contracts live in `contracts/`. Each is an independent Soroban workspace member.

```bash
cd contracts

# Build all
stellar contract build

# Test all
cargo test --manifest-path health_data_nft/Cargo.toml
cargo test --manifest-path model_registry/Cargo.toml
cargo test --manifest-path royalty_distributor/Cargo.toml
```

### Deployed Testnet Contracts

| Contract | Address |
|---|---|
| HealthDataNFT | `CBGJEPGSYG2NVTJILDHO3OU5IILR5TPU77LDQA23B4HJQQNZ65UX2YRE` |
| ModelRegistry | `CC2IIYHDYN6J4PGRARC6ZVSLEH3BFOCTNN6HXGNGNG6ELTWZYFPF5CPT` |
| RoyaltyDistributor | `CAY5VUJBZU6KQRKXH4UM62SCEGBXMGFMZ3W6LCEBSJYVU4G5VURPIQEQ` |

---

## Development Workflow

1. Fork the repo and create a branch: `git checkout -b feat/your-feature`
2. Make your changes
3. Ensure TypeScript compiles: `npx tsc --noEmit` in `backend/` and `frontend/`
4. Ensure contracts build: `stellar contract build` in `contracts/`
5. Commit with a clear message: `git commit -m "feat: add X"`
6. Push and open a Pull Request against `main`

### Commit Message Format

```
type: short description

Types: feat | fix | chore | docs | refactor | test
```

---

## Security

- Never commit `.env` files or secret keys
- Patient data hashes must be computed off-chain before submission
- All contract state changes require proper `require_auth()` authorization

---

## License

MIT © BioForge Network

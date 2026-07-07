//! ModelRegistry — Soroban Contract
//!
//! Records encrypted federated learning model weight updates on-chain.
//! Each "round" of federated learning produces an aggregated model update
//! that gets anchored here as an immutable record. Participating patient
//! token IDs are stored so the royalty distributor can look up contributors.

#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short,
    Address, BytesN, Env, String, Symbol, Vec,
};

// ─── Storage Keys ────────────────────────────────────────────────────────────

const ADMIN: Symbol = symbol_short!("ADMIN");
const ROUND_COUNT: Symbol = symbol_short!("ROUNDS");

// ─── Data Types ──────────────────────────────────────────────────────────────

#[contracttype]
#[derive(Clone)]
pub struct ModelUpdate {
    /// Sequential round number (1-indexed)
    pub round_id: u64,
    /// Keccak/SHA-256 hash of the aggregated model weights WASM/binary
    pub weights_hash: BytesN<32>,
    /// IPFS CID of the encrypted model weights bundle
    pub weights_ipfs_cid: String,
    /// Human-readable model name / version tag
    pub model_name: String,
    /// Number of participating nodes in this round
    pub participant_count: u32,
    /// Token IDs of patients whose data contributed to this round
    pub contributing_token_ids: Vec<u64>,
    /// Address of the coordinator that submitted this update
    pub submitted_by: Address,
    /// Ledger timestamp
    pub recorded_at: u64,
    /// Whether a commercial license has been issued for this model
    pub licensed: bool,
}

#[contracttype]
pub enum DataKey {
    /// Maps round_id → ModelUpdate
    Round(u64),
}

// ─── Contract ────────────────────────────────────────────────────────────────

#[contract]
pub struct ModelRegistry;

#[contractimpl]
impl ModelRegistry {
    /// Initialize with an admin (the federated learning coordinator).
    pub fn initialize(env: Env, admin: Address) {
        if env.storage().instance().has(&ADMIN) {
            panic!("already initialized");
        }
        env.storage().instance().set(&ADMIN, &admin);
        env.storage().instance().set(&ROUND_COUNT, &0u64);
        env.storage().instance().extend_ttl(100_000, 100_000);
    }

    /// Record a new federated learning round.
    /// Only the admin coordinator may call this.
    pub fn record_round(
        env: Env,
        coordinator: Address,
        weights_hash: BytesN<32>,
        weights_ipfs_cid: String,
        model_name: String,
        participant_count: u32,
        contributing_token_ids: Vec<u64>,
    ) -> u64 {
        coordinator.require_auth();

        // Verify caller is admin
        let admin: Address = env.storage().instance().get(&ADMIN).expect("not initialized");
        if coordinator != admin {
            panic!("only admin coordinator can record rounds");
        }

        let round_id: u64 = env.storage().instance().get(&ROUND_COUNT).unwrap_or(0) + 1;
        env.storage().instance().set(&ROUND_COUNT, &round_id);

        let update = ModelUpdate {
            round_id,
            weights_hash,
            weights_ipfs_cid,
            model_name,
            participant_count,
            contributing_token_ids,
            submitted_by: coordinator,
            recorded_at: env.ledger().timestamp(),
            licensed: false,
        };

        let key = DataKey::Round(round_id);
        env.storage().persistent().set(&key, &update);
        env.storage().persistent().extend_ttl(&key, 100_000, 100_000);

        round_id
    }

    /// Mark a model round as licensed (called by royalty distributor or admin).
    pub fn mark_licensed(env: Env, caller: Address, round_id: u64) {
        caller.require_auth();

        let admin: Address = env.storage().instance().get(&ADMIN).expect("not initialized");
        if caller != admin {
            panic!("only admin can mark as licensed");
        }

        let key = DataKey::Round(round_id);
        let mut update: ModelUpdate = env
            .storage()
            .persistent()
            .get(&key)
            .expect("round not found");

        update.licensed = true;
        env.storage().persistent().set(&key, &update);
    }

    // ─── View Functions ──────────────────────────────────────────────────────

    /// Get model update for a given round.
    pub fn get_round(env: Env, round_id: u64) -> ModelUpdate {
        env.storage()
            .persistent()
            .get(&DataKey::Round(round_id))
            .expect("round not found")
    }

    /// Get contributors for a round.
    pub fn get_contributors(env: Env, round_id: u64) -> Vec<u64> {
        let update: ModelUpdate = env
            .storage()
            .persistent()
            .get(&DataKey::Round(round_id))
            .expect("round not found");
        update.contributing_token_ids
    }

    /// Total rounds recorded.
    pub fn total_rounds(env: Env) -> u64 {
        env.storage().instance().get(&ROUND_COUNT).unwrap_or(0)
    }

    /// Get admin address.
    pub fn admin(env: Env) -> Address {
        env.storage().instance().get(&ADMIN).expect("not initialized")
    }
}

// ─── Tests ────────────────────────────────────────────────────────────────────

#[cfg(test)]
mod tests {
    use super::*;
    use soroban_sdk::{
        testutils::{Address as _, Ledger},
        vec, Env,
    };

    #[test]
    fn test_record_and_query_round() {
        let env = Env::default();
        env.mock_all_auths();
        env.ledger().with_mut(|l| l.timestamp = 2_000_000);

        let contract_id = env.register(ModelRegistry, ());
        let client = ModelRegistryClient::new(&env, &contract_id);

        let admin = Address::generate(&env);
        client.initialize(&admin);

        let hash = BytesN::from_array(&env, &[2u8; 32]);
        let cid = String::from_str(&env, "QmModelWeightsCID");
        let name = String::from_str(&env, "DiabetesDetector-v1");
        let token_ids: Vec<u64> = vec![&env, 1u64, 2u64, 3u64];

        let round_id = client.record_round(&admin, &hash, &cid, &name, &10u32, &token_ids);
        assert_eq!(round_id, 1);

        let update = client.get_round(&round_id);
        assert_eq!(update.participant_count, 10);
        assert_eq!(update.licensed, false);
        assert_eq!(client.total_rounds(), 1);
    }
}

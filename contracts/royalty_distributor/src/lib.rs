//! RoyaltyDistributor — Soroban Contract
//!
//! Handles automatic royalty distribution to patients whose health data
//! contributed to a licensed AI model. A pharma/biotech company deposits
//! XLM (Stellar's native asset) into this contract, specifies the model
//! round and contributing patient wallet addresses, and the contract
//! splits the payment equally among all contributors.

#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short,
    token, Address, Env, Map, String, Symbol, Vec,
};

// ─── Storage Keys ────────────────────────────────────────────────────────────

const ADMIN: Symbol = symbol_short!("ADMIN");
const DIST_COUNT: Symbol = symbol_short!("DISTCNT");

// ─── Data Types ──────────────────────────────────────────────────────────────

#[contracttype]
#[derive(Clone)]
pub struct Distribution {
    pub distribution_id: u64,
    /// Round ID from ModelRegistry this distribution is for
    pub round_id: u64,
    /// Pharma/biotech company that deposited the royalty
    pub payer: Address,
    /// Total amount deposited (in stroops: 1 XLM = 10_000_000 stroops)
    pub total_amount: i128,
    /// Per-contributor payout (total / contributors)
    pub per_contributor: i128,
    /// Number of contributors paid
    pub contributor_count: u32,
    /// Timestamp of distribution
    pub distributed_at: u64,
    /// License reference string (e.g. deal ID / contract reference)
    pub license_ref: String,
}

#[contracttype]
pub enum DataKey {
    Distribution(u64),
    /// Track total earned per patient address
    PatientEarnings(Address),
}

// ─── Contract ────────────────────────────────────────────────────────────────

#[contract]
pub struct RoyaltyDistributor;

#[contractimpl]
impl RoyaltyDistributor {
    /// Initialize with admin and the XLM token contract address.
    pub fn initialize(env: Env, admin: Address) {
        if env.storage().instance().has(&ADMIN) {
            panic!("already initialized");
        }
        env.storage().instance().set(&ADMIN, &admin);
        env.storage().instance().set(&DIST_COUNT, &0u64);
        env.storage().instance().extend_ttl(100_000, 100_000);
    }

    /// Distribute royalties to a list of patient wallet addresses.
    ///
    /// The payer must have approved this contract to transfer `total_amount`
    /// from their account (using the XLM token allowance mechanism).
    ///
    /// Parameters:
    /// - `payer`: pharma/biotech company address
    /// - `xlm_token`: the Stellar native XLM token contract address
    /// - `round_id`: the model registry round being licensed
    /// - `recipients`: patient wallet addresses to pay
    /// - `total_amount`: total XLM (in stroops) to distribute
    /// - `license_ref`: deal/reference string for audit trail
    pub fn distribute(
        env: Env,
        payer: Address,
        xlm_token: Address,
        round_id: u64,
        recipients: Vec<Address>,
        total_amount: i128,
        license_ref: String,
    ) -> u64 {
        payer.require_auth();

        let count = recipients.len() as i128;
        if count == 0 {
            panic!("no recipients");
        }
        if total_amount <= 0 {
            panic!("total_amount must be positive");
        }

        let per_contributor = total_amount / count;
        if per_contributor == 0 {
            panic!("amount too small to distribute");
        }

        // Use Soroban token client to transfer XLM from payer to each recipient
        let token_client = token::Client::new(&env, &xlm_token);

        for recipient in recipients.iter() {
            token_client.transfer(&payer, &recipient, &per_contributor);

            // Track cumulative earnings per patient
            let key = DataKey::PatientEarnings(recipient.clone());
            let current: i128 = env.storage().persistent().get(&key).unwrap_or(0);
            env.storage().persistent().set(&key, &(current + per_contributor));
            env.storage().persistent().extend_ttl(&key, 100_000, 100_000);
        }

        // Record the distribution
        let dist_id: u64 = env.storage().instance().get(&DIST_COUNT).unwrap_or(0) + 1;
        env.storage().instance().set(&DIST_COUNT, &dist_id);

        let distribution = Distribution {
            distribution_id: dist_id,
            round_id,
            payer,
            total_amount,
            per_contributor,
            contributor_count: recipients.len(),
            distributed_at: env.ledger().timestamp(),
            license_ref,
        };

        let key = DataKey::Distribution(dist_id);
        env.storage().persistent().set(&key, &distribution);
        env.storage().persistent().extend_ttl(&key, 100_000, 100_000);

        dist_id
    }

    // ─── View Functions ──────────────────────────────────────────────────────

    /// Get distribution record by ID.
    pub fn get_distribution(env: Env, dist_id: u64) -> Distribution {
        env.storage()
            .persistent()
            .get(&DataKey::Distribution(dist_id))
            .expect("distribution not found")
    }

    /// Get total earnings for a patient address.
    pub fn get_patient_earnings(env: Env, patient: Address) -> i128 {
        env.storage()
            .persistent()
            .get(&DataKey::PatientEarnings(patient))
            .unwrap_or(0)
    }

    /// Total distributions executed.
    pub fn total_distributions(env: Env) -> u64 {
        env.storage().instance().get(&DIST_COUNT).unwrap_or(0)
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

    // Note: Full token transfer tests require a mock token contract.
    // Integration tests are in the backend test suite.

    #[test]
    fn test_initialize() {
        let env = Env::default();
        env.mock_all_auths();

        let contract_id = env.register(RoyaltyDistributor, ());
        let client = RoyaltyDistributorClient::new(&env, &contract_id);

        let admin = Address::generate(&env);
        client.initialize(&admin);

        assert_eq!(client.admin(), admin);
        assert_eq!(client.total_distributions(), 0);
    }
}

//! HealthDataNFT — Soroban Contract
//!
//! Tokenizes a patient's anonymized health profile as a Real-World Asset (RWA).
//! Each patient mints exactly one NFT linked to their Stellar address.
//! The NFT stores a SHA-256 hash of the anonymized profile (computed off-chain)
//! and the IPFS CID of the encrypted data bundle.

#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short,
    Address, BytesN, Env, Map, String, Symbol,
};

// ─── Storage Keys ────────────────────────────────────────────────────────────

const ADMIN: Symbol = symbol_short!("ADMIN");
const NFT_COUNT: Symbol = symbol_short!("NFTCOUNT");

// ─── Data Types ──────────────────────────────────────────────────────────────

#[contracttype]
#[derive(Clone)]
pub struct HealthDataToken {
    /// Stellar address of the patient/owner
    pub owner: Address,
    /// SHA-256 hash of the anonymized health profile (32 bytes)
    pub profile_hash: BytesN<32>,
    /// IPFS CID of the encrypted data bundle (stored as string)
    pub ipfs_cid: String,
    /// Unix timestamp when the token was minted
    pub minted_at: u64,
    /// Whether the patient has consented to contribute to AI training
    pub ai_consent: bool,
    /// Token ID (sequential)
    pub token_id: u64,
}

#[contracttype]
pub enum DataKey {
    /// Maps token_id → HealthDataToken
    Token(u64),
    /// Maps patient Address → token_id
    PatientToken(Address),
}

// ─── Contract ────────────────────────────────────────────────────────────────

#[contract]
pub struct HealthDataNft;

#[contractimpl]
impl HealthDataNft {
    /// Initialize the contract with an admin address.
    pub fn initialize(env: Env, admin: Address) {
        if env.storage().instance().has(&ADMIN) {
            panic!("already initialized");
        }
        env.storage().instance().set(&ADMIN, &admin);
        env.storage().instance().set(&NFT_COUNT, &0u64);
        env.storage().instance().extend_ttl(100_000, 100_000);
    }

    /// Mint a health data NFT for the calling patient.
    /// Each address can only mint once.
    pub fn mint(
        env: Env,
        patient: Address,
        profile_hash: BytesN<32>,
        ipfs_cid: String,
        ai_consent: bool,
    ) -> u64 {
        // Patient must authorize this call
        patient.require_auth();

        // Ensure patient hasn't already minted
        let patient_key = DataKey::PatientToken(patient.clone());
        if env.storage().persistent().has(&patient_key) {
            panic!("patient already has a token");
        }

        // Increment counter
        let token_id: u64 = env.storage().instance().get(&NFT_COUNT).unwrap_or(0) + 1;
        env.storage().instance().set(&NFT_COUNT, &token_id);

        let token = HealthDataToken {
            owner: patient.clone(),
            profile_hash,
            ipfs_cid,
            minted_at: env.ledger().timestamp(),
            ai_consent,
            token_id,
        };

        // Persist token data
        let token_key = DataKey::Token(token_id);
        env.storage().persistent().set(&token_key, &token);
        env.storage().persistent().set(&patient_key, &token_id);
        env.storage().persistent().extend_ttl(&token_key, 100_000, 100_000);
        env.storage().persistent().extend_ttl(&patient_key, 100_000, 100_000);

        token_id
    }

    /// Update AI consent flag for the token owner.
    pub fn set_consent(env: Env, patient: Address, ai_consent: bool) {
        patient.require_auth();

        let patient_key = DataKey::PatientToken(patient.clone());
        let token_id: u64 = env
            .storage()
            .persistent()
            .get(&patient_key)
            .expect("no token for patient");

        let token_key = DataKey::Token(token_id);
        let mut token: HealthDataToken = env
            .storage()
            .persistent()
            .get(&token_key)
            .expect("token not found");

        token.ai_consent = ai_consent;
        env.storage().persistent().set(&token_key, &token);
    }

    /// Update the IPFS CID (e.g., when patient uploads new data).
    pub fn update_ipfs_cid(env: Env, patient: Address, new_cid: String) {
        patient.require_auth();

        let patient_key = DataKey::PatientToken(patient.clone());
        let token_id: u64 = env
            .storage()
            .persistent()
            .get(&patient_key)
            .expect("no token for patient");

        let token_key = DataKey::Token(token_id);
        let mut token: HealthDataToken = env
            .storage()
            .persistent()
            .get(&token_key)
            .expect("token not found");

        token.ipfs_cid = new_cid;
        env.storage().persistent().set(&token_key, &token);
    }

    // ─── View Functions ──────────────────────────────────────────────────────

    /// Get token data by token ID.
    pub fn get_token(env: Env, token_id: u64) -> HealthDataToken {
        env.storage()
            .persistent()
            .get(&DataKey::Token(token_id))
            .expect("token not found")
    }

    /// Get token ID for a patient address.
    pub fn get_patient_token_id(env: Env, patient: Address) -> u64 {
        env.storage()
            .persistent()
            .get(&DataKey::PatientToken(patient))
            .expect("no token for patient")
    }

    /// Get total number of minted tokens.
    pub fn total_supply(env: Env) -> u64 {
        env.storage().instance().get(&NFT_COUNT).unwrap_or(0)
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
        Env,
    };

    #[test]
    fn test_mint_and_query() {
        let env = Env::default();
        env.mock_all_auths();
        env.ledger().with_mut(|l| l.timestamp = 1_000_000);

        let contract_id = env.register(HealthDataNft, ());
        let client = HealthDataNftClient::new(&env, &contract_id);

        let admin = Address::generate(&env);
        let patient = Address::generate(&env);

        client.initialize(&admin);

        let hash = BytesN::from_array(&env, &[1u8; 32]);
        let cid = String::from_str(&env, "QmTestCID123");

        let token_id = client.mint(&patient, &hash, &cid, &true);
        assert_eq!(token_id, 1);

        let token = client.get_token(&token_id);
        assert_eq!(token.owner, patient);
        assert_eq!(token.ai_consent, true);
        assert_eq!(client.total_supply(), 1);
    }

    #[test]
    #[should_panic(expected = "patient already has a token")]
    fn test_double_mint_fails() {
        let env = Env::default();
        env.mock_all_auths();

        let contract_id = env.register(HealthDataNft, ());
        let client = HealthDataNftClient::new(&env, &contract_id);

        let admin = Address::generate(&env);
        let patient = Address::generate(&env);

        client.initialize(&admin);

        let hash = BytesN::from_array(&env, &[1u8; 32]);
        let cid = String::from_str(&env, "QmTestCID");

        client.mint(&patient, &hash, &cid, &true);
        client.mint(&patient, &hash, &cid, &true); // should panic
    }
}

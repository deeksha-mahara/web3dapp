//! Simple Poll Smart Contract for Stellar
//! 
//! This contract allows users to vote on a poll with 3 options (A, B, C).
//! It prevents double voting and tracks vote counts.

#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, vec, Env, Symbol, Vec, String, log
};

// Define the vote counts structure
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct PollResults {
    pub votes_a: u32,
    pub votes_b: u32,
    pub votes_c: u32,
    pub total_votes: u32,
}

// Contract identifier
#[contract]
pub struct PollContract;

// Storage keys
const VOTES_A: Symbol = symbol_short!("VA");
const VOTES_B: Symbol = symbol_short!("VB");
const VOTES_C: Symbol = symbol_short!("VC");
const VOTERS: Symbol = symbol_short!("VTRS");

#[contractimpl]
impl PollContract {
    /// Cast a vote for one of the options
    /// 
    /// # Arguments
    /// * `env` - The Soroban environment
    /// * `option` - The option to vote for ("A", "B", or "C")
    /// * `voter_address` - The address of the voter (as a string)
    /// 
    /// # Panics
    /// * If the option is invalid (not A, B, or C)
    /// * If the voter has already voted
    pub fn vote(env: Env, option: String, voter_address: String) {
        // Validate the option
        let option_str = option.to_string();
        if option_str != String::from_str(&env, "A") 
            && option_str != String::from_str(&env, "B")
            && option_str != String::from_str(&env, "C") {
            panic!("Invalid option. Must be A, B, or C");
        }

        // Check if voter has already voted
        let voters: Vec<String> = env.storage().instance().get(&VOTERS).unwrap_or(vec![&env]);
        
        // Check for duplicate voting
        for i in 0..voters.len() {
            if voters.get(i).unwrap() == voter_address {
                panic!("This address has already voted");
            }
        }

        // Add voter to the list
        let mut updated_voters = voters.clone();
        updated_voters.push_back(voter_address.clone());
        env.storage().instance().set(&VOTERS, &updated_voters);

        // Increment the vote count for the chosen option
        if option_str == String::from_str(&env, "A") {
            let votes_a: u32 = env.storage().instance().get(&VOTES_A).unwrap_or(0);
            env.storage().instance().set(&VOTES_A, &(votes_a + 1));
        } else if option_str == String::from_str(&env, "B") {
            let votes_b: u32 = env.storage().instance().get(&VOTES_B).unwrap_or(0);
            env.storage().instance().set(&VOTES_B, &(votes_b + 1));
        } else {
            let votes_c: u32 = env.storage().instance().get(&VOTES_C).unwrap_or(0);
            env.storage().instance().set(&VOTES_C, &(votes_c + 1));
        }

        // Log the vote
        log!(
            &env,
            "Vote recorded: Option {} from {}",
            option_str,
            voter_address
        );
    }

    /// Get the current poll results
    /// 
    /// # Returns
    /// * `PollResults` - Contains vote counts for all options
    pub fn get_results(env: Env) -> PollResults {
        let votes_a: u32 = env.storage().instance().get(&VOTES_A).unwrap_or(0);
        let votes_b: u32 = env.storage().instance().get(&VOTES_B).unwrap_or(0);
        let votes_c: u32 = env.storage().instance().get(&VOTES_C).unwrap_or(0);
        
        PollResults {
            votes_a,
            votes_b,
            votes_c,
            total_votes: votes_a + votes_b + votes_c,
        }
    }

    /// Check if an address has already voted
    /// 
    /// # Arguments
    /// * `env` - The Soroban environment
    /// * `address` - The address to check
    /// 
    /// # Returns
    /// * `bool` - true if the address has voted, false otherwise
    pub fn has_voted(env: Env, address: String) -> bool {
        let voters: Vec<String> = env.storage().instance().get(&VOTERS).unwrap_or(vec![&env]);
        
        for i in 0..voters.len() {
            if voters.get(i).unwrap() == address {
                return true;
            }
        }
        
        false
    }

    /// Get the total number of votes
    /// 
    /// # Returns
    /// * `u32` - Total vote count
    pub fn get_total_votes(env: Env) -> u32 {
        let votes_a: u32 = env.storage().instance().get(&VOTES_A).unwrap_or(0);
        let votes_b: u32 = env.storage().instance().get(&VOTES_B).unwrap_or(0);
        let votes_c: u32 = env.storage().instance().get(&VOTES_C).unwrap_or(0);
        
        votes_a + votes_b + votes_c
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use soroban_sdk::testutils::AssertPanic;
    use soroban_sdk::Env;

    #[test]
    fn test_vote_and_get_results() {
        let env = Env::default();
        let contract_id = env.register_contract(None, PollContract);
        let client = PollContractClient::new(&env, &contract_id);

        // Vote with address 1
        let voter1 = String::from_str(&env, "ADDRESS1");
        client.vote(&String::from_str(&env, "A"), &voter1);

        // Vote with address 2
        let voter2 = String::from_str(&env, "ADDRESS2");
        client.vote(&String::from_str(&env, "B"), &voter2);

        // Check results
        let results = client.get_results();
        assert_eq!(results.votes_a, 1);
        assert_eq!(results.votes_b, 1);
        assert_eq!(results.votes_c, 0);
        assert_eq!(results.total_votes, 2);
    }

    #[test]
    fn test_double_voting() {
        let env = Env::default();
        let contract_id = env.register_contract(None, PollContract);
        let client = PollContractClient::new(&env, &contract_id);

        let voter = String::from_str(&env, "ADDRESS1");
        client.vote(&String::from_str(&env, "A"), &voter);

        // Try to vote again - should panic
        env.try_invoke_contract_testutils(|| {
            client.vote(&String::from_str(&env, "B"), &voter);
        }).expect_err("Should panic on double voting");
    }

    #[test]
    fn test_has_voted() {
        let env = Env::default();
        let contract_id = env.register_contract(None, PollContract);
        let client = PollContractClient::new(&env, &contract_id);

        let voter1 = String::from_str(&env, "ADDRESS1");
        let voter2 = String::from_str(&env, "ADDRESS2");

        // Check before voting
        assert!(!client.has_voted(&voter1));
        assert!(!client.has_voted(&voter2));

        // Vote with address 1
        client.vote(&String::from_str(&env, "A"), &voter1);

        // Check after voting
        assert!(client.has_voted(&voter1));
        assert!(!client.has_voted(&voter2));
    }

    #[test]
    fn test_invalid_option() {
        let env = Env::default();
        let contract_id = env.register_contract(None, PollContract);
        let client = PollContractClient::new(&env, &contract_id);

        let voter = String::from_str(&env, "ADDRESS1");

        // Try to vote for invalid option - should panic
        env.try_invoke_contract_testutils(|| {
            client.vote(&String::from_str(&env, "D"), &voter);
        }).expect_err("Should panic on invalid option");
    }
}

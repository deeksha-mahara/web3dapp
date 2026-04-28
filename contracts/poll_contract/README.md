# Simple Poll Smart Contract for Stellar

A beginner-friendly Stellar Soroban smart contract that implements a simple polling system with 3 options (A, B, C).

## Features

- ✅ Vote for one of three options (A, B, or C)
- ✅ Prevent double voting
- ✅ Track vote counts
- ✅ Check if an address has voted
- ✅ Get total poll results

## Contract Functions

### 1. `vote(option, voterAddress)`
Cast a vote for an option.

**Parameters:**
- `option`: String - "A", "B", or "C"
- `voterAddress`: String - The voter's Stellar address

**Panics if:**
- Option is invalid (not A, B, or C)
- Voter has already voted

### 2. `getResults()`
Get current vote counts for all options.

**Returns:**
```rust
PollResults {
    votes_a: u32,
    votes_b: u32,
    votes_c: u32,
    total_votes: u32
}
```

### 3. `hasVoted(address)`
Check if an address has already voted.

**Returns:** `bool` (true/false)

### 4. `getTotalVotes()`
Get the total number of votes cast.

**Returns:** `u32`

---

## Step-by-Step Deployment Guide

### Prerequisites

1. **Install Rust** (if not already installed)
   ```bash
   # Visit https://rustup.rs/
   curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
   ```

2. **Install Soroban CLI**
   ```bash
   # Using cargo
   cargo install --locked soroban-cli
   
   # Or using npm
   npm install -g @stellar/soroban-cli
   ```

3. **Verify Installation**
   ```bash
   soroban --version
   cargo --version
   ```

---

### Step 1: Build the Contract

Navigate to the contract directory and build:

```bash
cd contracts/poll_contract

# Build the contract
cargo build --target wasm32-unknown-unknown --release

# The compiled WASM file will be at:
# target/wasm32-unknown-unknown/release/poll_contract.wasm
```

**Install WASM target if needed:**
```bash
rustup target add wasm32-unknown-unknown
```

---

### Step 2: Set Up Stellar Testnet

#### 2.1 Create a Stellar Account

1. Go to [Stellar Laboratory](https://laboratory.stellar.org/)
2. Go to "Create Account"
3. Or use Friendbot to fund a testnet account:
   ```bash
   # Generate a keypair (using stellar-cli or any Stellar tool)
   # Then fund it with Friendbot:
   curl "https://friendbot.stellar.org?addr=YOUR_PUBLIC_KEY"
   ```

#### 2.2 Add Testnet Configuration

```bash
# Add testnet network
soroban network add testnet \
  --rpc-url https://soroban-testnet.stellar.org:443 \
  --network-passphrase "Test SDF Network ; September 2015"

# Add your account
soroban keys add my_account \
  --seed "YOUR_SECRET_KEY"
```

---

### Step 3: Deploy the Contract

```bash
# Deploy to testnet
soroban contract deploy \
  --wasm target/wasm32-unknown-unknown/release/poll_contract.wasm \
  --source my_account \
  --network testnet

# This will output a Contract ID - save it!
# Example: CABC123...XYZ
```

**Save the Contract ID** - you'll need it to interact with the contract.

---

### Step 4: Interact with the Contract

#### Vote for an Option

```bash
soroban contract invoke \
  --id YOUR_CONTRACT_ID \
  --source my_account \
  --network testnet \
  -- \
  vote \
  --option "A" \
  --voter_address "GYOUR_STELLAR_ADDRESS"
```

#### Get Poll Results

```bash
soroban contract invoke \
  --id YOUR_CONTRACT_ID \
  --source my_account \
  --network testnet \
  -- \
  get_results
```

#### Check if Address Has Voted

```bash
soroban contract invoke \
  --id YOUR_CONTRACT_ID \
  --source my_account \
  --network testnet \
  -- \
  has_voted \
  --address "GYOUR_STELLAR_ADDRESS"
```

#### Get Total Votes

```bash
soroban contract invoke \
  --id YOUR_CONTRACT_ID \
  --source my_account \
  --network testnet \
  -- \
  get_total_votes
```

---

### Step 5: Run Tests

Before deploying, you can run local tests:

```bash
cd contracts/poll_contract

# Run all tests
cargo test

# Run specific test
cargo test test_vote_and_get_results
```

---

## Example Usage Flow

```bash
# 1. Deploy contract
soroban contract deploy --wasm target/wasm32-unknown-unknown/release/poll_contract.wasm --source my_account --network testnet
# Output: CONTRACT_ID=CABC123...

# 2. Alice votes for A
soroban contract invoke --id $CONTRACT_ID --source my_account --network testnet -- vote --option "A" --voter_address "GALICE..."

# 3. Bob votes for B
soroban contract invoke --id $CONTRACT_ID --source my_account --network testnet -- vote --option "B" --voter_address "GBOB..."

# 4. Get results
soroban contract invoke --id $CONTRACT_ID --source my_account --network testnet -- get_results
# Output: {votes_a: 1, votes_b: 1, votes_c: 0, total_votes: 2}

# 5. Check if Alice voted
soroban contract invoke --id $CONTRACT_ID --source my_account --network testnet -- has_voted --address "GALICE..."
# Output: true

# 6. Try to vote again (Alice tries to vote for B)
soroban contract invoke --id $CONTRACT_ID --source my_account --network testnet -- vote --option "B" --voter_address "GALICE..."
# Error: This address has already voted
```

---

## Project Structure

```
contracts/poll_contract/
├── Cargo.toml          # Rust dependencies and build config
└── src/
    └── lib.rs          # Smart contract code
```

---

## Important Notes

### Storage
- This contract uses **instance storage** which persists for the lifetime of the contract
- For production, consider using **persistent storage** with expiration for large voter lists

### Gas Limits
- Keep voter lists manageable to avoid exceeding gas limits
- For large-scale polls, consider a different data structure or pagination

### Security
- This is a simple example for learning
- For production, add proper access controls and audit the contract
- Consider using Stellar addresses (`Address` type) instead of strings in production

---

## Troubleshooting

### "wasm32-unknown-unknown target not found"
```bash
rustup target add wasm32-unknown-unknown
```

### "soroban command not found"
```bash
cargo install --locked soroban-cli
# Make sure ~/.cargo/bin is in your PATH
```

### "Insufficient balance"
Make sure your testnet account is funded:
```bash
curl "https://friendbot.stellar.org?addr=YOUR_PUBLIC_KEY"
```

### Contract deployment fails
- Check your Stellar CLI version: `soroban --version`
- Ensure you're on testnet network
- Verify your account has sufficient XLM balance

---

## Resources

- [Soroban Documentation](https://soroban.stellar.org/)
- [Stellar Developers Guide](https://developers.stellar.org/)
- [Soroban CLI Reference](https://developers.stellar.org/docs/build/smart-contracts/getting-started/setup)
- [Stellar Laboratory](https://laboratory.stellar.org/)
- [Rust Book](https://doc.rust-lang.org/book/)

---

## License

ISC

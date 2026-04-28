# Quick Reference: Contract Interaction

## Common Commands

### Deploy Contract
```bash
soroban contract deploy \
  --wasm target/wasm32-unknown-unknown/release/poll_contract.wasm \
  --source my_account \
  --network testnet
```

### Invoke Functions

#### Vote
```bash
soroban contract invoke \
  --id CONTRACT_ID \
  --source my_account \
  --network testnet \
  -- \
  vote \
  --option "A" \
  --voter_address "GVOTER_ADDRESS"
```

#### Get Results
```bash
soroban contract invoke \
  --id CONTRACT_ID \
  --source my_account \
  --network testnet \
  -- \
  get_results
```

#### Check if Voted
```bash
soroban contract invoke \
  --id CONTRACT_ID \
  --source my_account \
  --network testnet \
  -- \
  has_voted \
  --address "GADDRESS_TO_CHECK"
```

#### Get Total Votes
```bash
soroban contract invoke \
  --id CONTRACT_ID \
  --source my_account \
  --network testnet \
  -- \
  get_total_votes
```

---

## Frontend Integration (JavaScript)

To integrate with the frontend, you'll use `@stellar/stellar-sdk`:

```javascript
import { Contract, StrKey } from '@stellar/stellar-sdk';

const contractId = 'YOUR_CONTRACT_ID';
const contract = new Contract(contractId);

// Call vote function
const voteTx = await contract.call('vote', 
  option,           // "A", "B", or "C"
  voterAddress      // Stellar address string
);

// Get results
const results = await contract.call('get_results');

// Check if voted
const hasVoted = await contract.call('has_voted', address);
```

---

## Storage Keys (For Reference)

The contract uses these storage keys:
- `VA` - Votes for option A
- `VB` - Votes for option B  
- `VC` - Votes for option C
- `VTRS` - List of voter addresses

---

## Data Types

### PollResults Structure
```rust
{
    votes_a: u32,
    votes_b: u32,
    votes_c: u32,
    total_votes: u32
}
```

---

## Error Messages

- `"Invalid option. Must be A, B, or C"` - Invalid vote option
- `"This address has already voted"` - Double voting attempt

---

## Test Commands

```bash
# Run all tests
cargo test

# Run with output
cargo test -- --nocapture

# Run specific test
cargo test test_vote_and_get_results
```

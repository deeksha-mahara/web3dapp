# Web3 Live Poll - Stellar Edition

A simple decentralized polling application built for the Stellar blockchain using Freighter wallet and Soroban smart contracts.

## Features

### Frontend
- ✅ Connect Stellar wallet using Freighter
- ✅ Display connected wallet public key
- ✅ Disconnect wallet option
- ✅ Vote on polls
- ✅ Real-time vote counting
- ✅ Clean, responsive UI
- ✅ Error handling for wallet issues

### Smart Contract
- ✅ Vote for one of three options (A, B, C)
- ✅ Prevent double voting
- ✅ Track vote counts on-chain
- ✅ Check if an address has voted
- ✅ Get total poll results

## Prerequisites

### 1. Install Freighter Wallet

Before using this app, you need to install the Freighter wallet extension:

- **Chrome**: [Install Freighter](https://chrome.google.com/webstore/detail/freighter/bcacfldniobegcmkkkjpachjfbmfpknp)
- **Firefox**: [Install Freighter](https://addons.mozilla.org/en-US/firefox/addon/freighter/)
- **Edge**: [Install Freighter](https://microsoftedge.microsoft.com/addons/detail/freighter/)

After installation:
1. Create a new Stellar account or import an existing one
2. Set up your wallet with a secure password
3. You're ready to use the dApp!

## How to Test

### Setup (First Time Only)

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```
   
   This will:
   - Start a local server on `http://localhost:3000`
   - Open your browser automatically
   - Enable hot module reloading

### Other Commands

**Build for production:**
```bash
npm run build
```
This creates an optimized build in the `dist/` folder.

**Preview production build:**
```bash
npm run preview
```
This serves the production build locally for testing.

## Usage

1. **Connect Wallet**
   - Click the "Connect Wallet" button
   - Freighter popup will appear
   - Approve the connection request
   - Your public key will be displayed

2. **Vote**
   - After connecting, the option buttons become enabled
   - Click Option A, B, or C to cast your vote
   - Watch the results update in real-time
   - Note: One vote per wallet session

3. **Disconnect**
   - Click "Disconnect Wallet" to disconnect
   - Voting buttons will be disabled

## Error Handling

The app handles these common scenarios:

- **Freighter not installed**: Shows error message with installation instructions
- **User rejects connection**: Displays friendly error message
- **Connection fails**: Shows appropriate error with retry option
- **Wallet disconnects**: Resets UI to initial state

## File Structure

```
web3-poll-dapp/
├── index.html                  # Main HTML entry point
├── style.css                   # Styling and responsive design
├── src/
│   └── main.js                 # Frontend application logic
├── contracts/
│   └── poll_contract/
│       ├── src/
│       │   └── lib.rs          # Soroban smart contract
│       ├── Cargo.toml          # Rust dependencies
│       └── README.md           # Contract deployment guide
│   └── QUICK_REFERENCE.md      # Quick command reference
├── vite.config.js              # Vite bundler configuration
├── package.json                # Frontend dependencies
└── README.md                   # This file
```

### Build Output (after `npm run build`):

```
dist/
├── index.html
├── assets/
│   ├── main-[hash].js          # Bundled JavaScript
│   └── style-[hash].css        # Bundled CSS
└── ... (other optimized assets)
```

## Technical Details

### Wallet Integration

This app uses the official `@stellar/freighter-api` package imported as an ES module:

```javascript
// Import from npm package
import { 
    requestAccess, 
    getAddress 
} from '@stellar/freighter-api';

// Request access from user (triggers Freighter popup)
await requestAccess();

// Get the wallet address
const address = await getAddress();
```

**Connection Flow:**
1. User clicks "Connect Wallet"
2. `requestAccess()` is called - Freighter popup appears
3. User approves the connection
4. `getAddress()` retrieves the Stellar wallet address
5. Address is displayed in the UI

**Important:** 
- The `@stellar/freighter-api` package is installed via npm and bundled with Vite
- Users must have the Freighter browser extension installed
- No automatic connection on page load - user must explicitly click "Connect Wallet"
- No manual `window.freighter` detection needed - the API handles it

### Next Steps for Production

1. **Deploy the Smart Contract**
   - Follow the guide in [contracts/poll_contract/README.md](contracts/poll_contract/README.md)
   - Deploy to Stellar testnet or mainnet
   - Save the contract ID

2. **Integrate Contract with Frontend**
   - Replace simulated voting with actual contract calls
   - Use `@stellar/stellar-sdk` to interact with the contract
   - Update vote counts from on-chain data
   - See [contracts/QUICK_REFERENCE.md](contracts/QUICK_REFERENCE.md) for examples

3. **Enhance Security**
   - Add proper access controls
   - Implement contract authorization
   - Audit the smart contract
   - Use Stellar `Address` type instead of strings

4. **Add Advanced Features**
   - Multiple polls
   - Poll creation and management
   - Time-limited voting
   - Vote delegation

## Troubleshooting

**"Freighter wallet is not installed"**
- Make sure the Freighter extension is installed and enabled
- Refresh the page after installing Freighter

**"Connection rejected by user"**
- You declined the connection request in Freighter
- Click "Connect Wallet" again to retry

**Can't see the Freighter popup**
- Check if popup blockers are enabled
- Allow popups for this site in your browser settings

## Resources

### Frontend
- [Stellar Documentation](https://developers.stellar.org/)
- [Freighter Wallet Docs](https://www.freighter.app/)
- [Stellar SDK for JavaScript](https://stellar.github.io/js-stellar-sdk/)

### Smart Contracts
- [Soroban Documentation](https://soroban.stellar.org/)
- [Soroban CLI Reference](https://developers.stellar.org/docs/build/smart-contracts/getting-started/setup)
- [Stellar Laboratory](https://laboratory.stellar.org/)
- [Rust Book](https://doc.rust-lang.org/book/)

### Tools
- [StellarWalletsKit](https://github.com/Creit-Tech/StellarWalletsKit)
- [Stellar Expert](https://stellar.expert/) - Block explorer

## License

ISC

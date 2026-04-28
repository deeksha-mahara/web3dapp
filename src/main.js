// Stellar Freighter Wallet Integration
// Using official @stellar/freighter-api package
// Documentation: https://github.com/stellar/freighter

import { 
    requestAccess, 
    getAddress 
} from '@stellar/freighter-api';

// State management
let walletConnected = false;
let currentAccount = null;
let votes = {
    A: 0,
    B: 0,
    C: 0
};

// DOM Elements
const connectWalletBtn = document.getElementById('connectWallet');
const walletAddressDisplay = document.getElementById('walletAddress');
const optionA = document.getElementById('optionA');
const optionB = document.getElementById('optionB');
const optionC = document.getElementById('optionC');
const statusMessage = document.getElementById('statusMessage');
const votesA = document.getElementById('votesA');
const votesB = document.getElementById('votesB');
const votesC = document.getElementById('votesC');
const totalVotes = document.getElementById('totalVotes');

// Status message helper
function showStatus(message, type = 'info') {
    statusMessage.textContent = message;
    statusMessage.className = `status-message ${type}`;
    
    // Clear message after 5 seconds for success/error
    if (type === 'success' || type === 'error') {
        setTimeout(() => {
            statusMessage.textContent = '';
            statusMessage.className = 'status-message';
        }, 5000);
    }
}

// Update results display
function updateResults() {
    votesA.textContent = `${votes.A} votes`;
    votesB.textContent = `${votes.B} votes`;
    votesC.textContent = `${votes.C} votes`;
    
    const total = votes.A + votes.B + votes.C;
    totalVotes.textContent = `Total Votes: ${total}`;
}

// Connect wallet function using Freighter
async function connectWallet() {
    try {
        console.log('Attempting to connect to Freighter wallet...');
        showStatus('Connecting wallet...', 'info');
        
        // Step 1: Request access from the user
        await requestAccess();
        
        console.log('Access granted, fetching address...');
        
        // Step 2: Get the wallet address (returns an object)
        const result = await getAddress();
        
        // Extract the address string from the result object
        const address = result.address;
        
        if (!address) {
            throw new Error('No address returned from Freighter');
        }
        
        // Step 3: Connection successful
        currentAccount = address;
        walletConnected = true;
        
        console.log('Wallet connected successfully. Address:', address);
        
        // Display shortened wallet address
        const shortenedAddress = `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
        walletAddressDisplay.textContent = `Connected: ${shortenedAddress}`;
        
        // Enable voting buttons
        optionA.disabled = false;
        optionB.disabled = false;
        optionC.disabled = false;
        
        // Update button to disconnect
        connectWalletBtn.textContent = 'Disconnect Wallet';
        connectWalletBtn.disabled = false;
        
        showStatus('Wallet connected successfully! You can now vote.', 'success');
        
    } catch (error) {
        console.error('Failed to connect wallet:', error);
        
        // Handle Freighter not installed
        if (error.message && (error.message.includes('not installed') || 
            error.message.includes('not available') ||
            error.message.includes('not found'))) {
            showStatus('Please install Freighter wallet to use this dApp.', 'error');
        }
        // Handle user rejection
        else if (error.message && (error.message.includes('rejected') || 
            error.message.includes('cancelled') ||
            error.message.includes('denied') ||
            error.message.includes('User rejected'))) {
            showStatus('Connection rejected by user. Please try again.', 'error');
        } else {
            showStatus(`Failed to connect: ${error.message || 'Unknown error'}`, 'error');
        }
    }
}

// Disconnect wallet function
function disconnectWallet() {
    walletConnected = false;
    currentAccount = null;
    walletAddressDisplay.textContent = '';
    
    // Disable voting buttons
    optionA.disabled = true;
    optionB.disabled = true;
    optionC.disabled = true;
    
    // Reset button to connect
    connectWalletBtn.textContent = 'Connect Wallet';
    
    showStatus('Wallet disconnected.', 'info');
}

// Vote function (simulated - would interact with smart contract in production)
async function vote(option) {
    if (!walletConnected) {
        showStatus('Please connect your wallet first!', 'error');
        return;
    }

    try {
        showStatus(`Submitting vote for Option ${option}...`, 'info');
        
        // Simulate transaction delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // In a real dApp, you would:
        // 1. Call the smart contract's vote function
        // 2. Wait for transaction confirmation
        // 3. Get the updated vote counts from the contract
        
        // Simulated vote counting
        votes[option]++;
        updateResults();
        
        showStatus(`Vote for Option ${option} submitted successfully!`, 'success');
        
        // Disable all option buttons after voting (one vote per wallet)
        optionA.disabled = true;
        optionB.disabled = true;
        optionC.disabled = true;
        
    } catch (error) {
        console.error('Error submitting vote:', error);
        showStatus('Transaction failed. Please try again.', 'error');
    }
}

// Event listeners
connectWalletBtn.addEventListener('click', () => {
    if (walletConnected) {
        disconnectWallet();
    } else {
        connectWallet();
    }
});
optionA.addEventListener('click', () => vote('A'));
optionB.addEventListener('click', () => vote('B'));
optionC.addEventListener('click', () => vote('C'));

// Initialize
updateResults();

// Check if wallet is already connected on page load
window.addEventListener('load', async () => {
    console.log('Page loaded, checking Freighter connection...');
    
    // Do NOT call getAddress() on page load
    // User must explicitly click "Connect Wallet" to connect
    console.log('Waiting for user to initiate wallet connection');
});

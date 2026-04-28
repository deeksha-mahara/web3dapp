// Stellar Freighter Wallet Integration
// Using the official Freighter wallet browser extension API
// Documentation: https://github.com/stellar/freighter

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

// Detect if Freighter wallet is installed
function isFreighterInstalled() {
    // Freighter injects window.freighter into the page
    // Check for both the object and the API
    const isInstalled = typeof window.freighter !== 'undefined' && 
                        window.freighter !== null &&
                        typeof window.freighter.isFreighterAvailable === 'function';
    
    console.log('Freighter wallet detected:', isInstalled);
    return isInstalled;
}

// Connect wallet function using Freighter
async function connectWallet() {
    // Step 1: Check if Freighter is installed
    if (!isFreighterInstalled()) {
        console.error('Freighter wallet is not installed');
        showStatus('Freighter wallet is not installed. Please install Freighter to use this dApp.', 'error');
        return;
    }

    try {
        console.log('Attempting to connect to Freighter wallet...');
        showStatus('Connecting wallet...', 'info');
        
        // Step 2: Check if Freighter is available/ready
        const isAvailable = await window.freighter.isFreighterAvailable();
        
        if (!isAvailable) {
            throw new Error('Freighter is not available. Please unlock your wallet.');
        }
        
        console.log('Freighter is available, requesting connection...');
        
        // Step 3: Get the public key (this will prompt user to connect if not already)
        const publicKey = await window.freighter.getPublicKey();
        
        if (!publicKey) {
            throw new Error('Could not retrieve public key');
        }
        
        // Step 4: Connection successful
        currentAccount = publicKey;
        walletConnected = true;
        
        console.log('Wallet connected successfully. Public key:', publicKey);
        
        // Display shortened wallet address
        const shortenedAddress = `${publicKey.substring(0, 6)}...${publicKey.substring(publicKey.length - 4)}`;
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
        
        // Handle user rejection specifically
        if (error.message && (error.message.includes('rejected') || 
            error.message.includes('cancelled') ||
            error.message.includes('denied'))) {
            showStatus('Connection rejected by user. Please try again.', 'error');
        } else if (error.message && error.message.includes('unlock')) {
            showStatus('Please unlock your Freighter wallet and try again.', 'error');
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
    console.log('Page loaded, checking for Freighter wallet...');
    
    // Check if Freighter wallet is available
    if (isFreighterInstalled()) {
        try {
            // Check if already connected
            const isAvailable = await window.freighter.isFreighterAvailable();
            
            if (isAvailable) {
                const publicKey = await window.freighter.getPublicKey();
                
                if (publicKey) {
                    console.log('Wallet already connected on page load:', publicKey);
                    currentAccount = publicKey;
                    walletConnected = true;
                    const shortenedAddress = `${publicKey.substring(0, 6)}...${publicKey.substring(publicKey.length - 4)}`;
                    walletAddressDisplay.textContent = `Connected: ${shortenedAddress}`;
                    optionA.disabled = false;
                    optionB.disabled = false;
                    optionC.disabled = false;
                    connectWalletBtn.textContent = 'Disconnect Wallet';
                }
            } else {
                console.log('Freighter installed but not available (locked or not connected)');
            }
        } catch (error) {
            console.error('Error checking wallet connection on load:', error);
        }
    } else {
        console.log('Freighter wallet not detected on page load');
    }
});


// Global state
let currentWallet = null;
let selectedCandidate = null;

let web3;
let votingContract;
let contractAddress = "0xae6c55E3257853958F18C6DCCc6e85F91b677226";
let contractABI = [
    {
      "inputs": [],
      "stateMutability": "nonpayable",
      "type": "constructor"
    },
    {
      "anonymous": false,
      "inputs": [],
      "name": "ElectionEnded",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [],
      "name": "ElectionStarted",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": false,
          "internalType": "address",
          "name": "voter",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "candidateId",
          "type": "uint256"
        }
      ],
      "name": "VoteCast",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": false,
          "internalType": "address",
          "name": "voter",
          "type": "address"
        }
      ],
      "name": "VoterRegistered",
      "type": "event"
    },
    {
      "inputs": [],
      "name": "admin",
      "outputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "name": "candidates",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "id",
          "type": "uint256"
        },
        {
          "internalType": "string",
          "name": "name",
          "type": "string"
        },
        {
          "internalType": "uint256",
          "name": "voteCount",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [],
      "name": "candidatesCount",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [],
      "name": "electionEnded",
      "outputs": [
        {
          "internalType": "bool",
          "name": "",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [],
      "name": "electionStarted",
      "outputs": [
        {
          "internalType": "bool",
          "name": "",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "name": "voters",
      "outputs": [
        {
          "internalType": "bool",
          "name": "isRegistered",
          "type": "bool"
        },
        {
          "internalType": "bool",
          "name": "hasVoted",
          "type": "bool"
        },
        {
          "internalType": "uint256",
          "name": "votedCandidateId",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [],
      "name": "startElection",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "endElection",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "string",
          "name": "_name",
          "type": "string"
        }
      ],
      "name": "addCandidate",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "_voterAddress",
          "type": "address"
        }
      ],
      "name": "registerVoter",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "_candidateId",
          "type": "uint256"
        }
      ],
      "name": "vote",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "getResults",
      "outputs": [
        {
          "internalType": "uint256[]",
          "name": "",
          "type": "uint256[]"
        },
        {
          "internalType": "string[]",
          "name": "",
          "type": "string[]"
        },
        {
          "internalType": "uint256[]",
          "name": "",
          "type": "uint256[]"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "_voter",
          "type": "address"
        }
      ],
      "name": "getVoterStatus",
      "outputs": [
        {
          "internalType": "bool",
          "name": "",
          "type": "bool"
        },
        {
          "internalType": "bool",
          "name": "",
          "type": "bool"
        },
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    }
  ];

window.onload = async () => {
  if (window.ethereum) {
    web3 = new Web3(window.ethereum);
    await window.ethereum.request({ method: "eth_requestAccounts" });
  } else {
    alert("MetaMask not detected");
    return;
  }

  votingContract = new web3.eth.Contract(contractABI, contractAddress);

  async function register() {
  const accounts = await web3.eth.getAccounts();
  await votingContract.methods
    .registerVoter(accounts[0])
    .send({ from: accounts[0] });

  alert("Voter registered successfully"); }

  async function vote(candidate) {
  const accounts = await web3.eth.getAccounts();
  await votingContract.methods
    .vote(candidate)
    .send({ from: accounts[0] });

  alert("Vote cast successfully");
}

async function loadResults() {
  document.getElementById("a").innerText =
    await votingContract.methods.getVotes("CandidateA").call();

  document.getElementById("b").innerText =
    await votingContract.methods.getVotes("CandidateB").call();
}

};

// Mock Ethereum provider for demonstration
// In production, this would be window.ethereum from MetaMask
const mockEthereum = {
    isMetaMask: true,
    request: async (request) => {
        console.log('MetaMask request:', request);
        
        if (request.method === 'eth_requestAccounts') {
            // Simulate MetaMask connection
            const accounts = ['0x742d35Cc6634C0532925a3b844Bc9eC4349E0b00'];
            currentWallet = accounts[0];
            return accounts;
        }
        
        if (request.method === 'eth_sendTransaction') {
            // Simulate transaction confirmation
            return '0x' + Math.random().toString(16).substring(2, 66);
        }
        
        return null;
    }
};

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    // Registration page
    const registerBtn = document.getElementById('registerBtn');
    const walletBtn = document.getElementById('connectWallet');
    const aadhaarInput = document.getElementById('aadhaar');
    
    if (registerBtn) {
        registerBtn.addEventListener('click', registerVoter);
    }
    
    if (walletBtn) {
        walletBtn.addEventListener('click', connectWallet);
    }
    
    if (aadhaarInput) {
        aadhaarInput.addEventListener('input', formatAadhaar);
    }
    
    // Voting page
    const voteBtn = document.getElementById('voteBtn');
    if (voteBtn) {
        voteBtn.addEventListener('click', castVote);
    }
    
    // Select candidate
    const candidateCards = document.querySelectorAll('.candidate-card');
    candidateCards.forEach(card => {
        card.addEventListener('click', function() {
            candidateCards.forEach(c => c.classList.remove('selected'));
            this.classList.add('selected');
            selectedCandidate = this.dataset.candidateId;
            console.log('Selected candidate:', selectedCandidate);
        });
    });
});

// Format Aadhaar number as user types
function formatAadhaar(e) {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 12) value = value.substring(0, 12);
    
    if (value.length > 8) {
        value = value.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3');
    } else if (value.length > 4) {
        value = value.replace(/(\d{4})(\d{4})/, '$1 $2');
    }
    
    e.target.value = value;
}

// Connect to MetaMask
async function connectWallet() {
    try {
        const ethereum = window.ethereum || mockEthereum;
        
        if (!ethereum) {
            showMessage('Please install MetaMask to continue!', 'error');
            return;
        }
        
        showMessage('Connecting to MetaMask...', 'info');
        
        // Request account access
        const accounts = await ethereum.request({ method: 'eth_requestAccounts' });
        
        if (accounts.length > 0) {
            currentWallet = accounts[0];
            showMessage(`Connected: ${formatAddress(currentWallet)}`, 'success');
            
            // Update wallet info display
            const walletInfo = document.querySelector('.wallet-info');
            if (walletInfo) {
                walletInfo.innerHTML = `
                    <strong>Connected Wallet:</strong><br>
                    ${formatAddress(currentWallet)}
                `;
            }
        }
    } catch (error) {
        console.error('Error connecting wallet:', error);
        showMessage('Failed to connect wallet. Please try again.', 'error');
    }
}

// Register voter
async function registerVoter() {
    const aadhaarInput = document.getElementById('aadhaar');
    const aadhaar = aadhaarInput.value.replace(/\s/g, '');
    
    if (aadhaar.length !== 12) {
        showMessage('Please enter a valid 12-digit Aadhaar number', 'error');
        return;
    }
    
    if (!currentWallet) {
        showMessage('Please connect your wallet first', 'error');
        return;
    }
    
    showMessage('Registering voter...', 'info');
    
    // Simulate API call delay
    setTimeout(() => {
        showMessage('Voter registered successfully! Redirecting to voting page...', 'success');
        
        // In production, this would redirect to voting page
        setTimeout(() => {
            window.location.href = 'voting.html';
        }, 2000);
    }, 1500);
}

// Cast vote
async function castVote() {
    if (!selectedCandidate) {
        showMessage('Please select a candidate', 'error');
        return;
    }
    
    if (!currentWallet) {
        showMessage('Please connect your wallet first', 'error');
        return;
    }
    
    const candidateName = document.querySelector(`[data-candidate-id="${selectedCandidate}"] h3`).textContent;
    
    try {
        showMessage(`Confirm vote for ${candidateName} in MetaMask...`, 'info');
        
        // Simulate MetaMask transaction
        const ethereum = window.ethereum || mockEthereum;
        const txHash = await ethereum.request({
            method: 'eth_sendTransaction',
            params: [{
                from: currentWallet,
                to: '0xContractAddressHere',
                value: '0x0',
                data: `0xVoteTxData${selectedCandidate}`
            }]
        });
        
        showMessage(`Vote cast successfully! Transaction: ${formatAddress(txHash)}`, 'success');
        
        // Redirect to results page
        setTimeout(() => {
            window.location.href = 'results.html';
        }, 3000);
        
    } catch (error) {
        console.error('Error casting vote:', error);
        showMessage('Failed to cast vote. Please try again.', 'error');
    }
}

// Helper functions
function formatAddress(address) {
    if (!address) return '';
    return address.substring(0, 6) + '...' + address.substring(address.length - 4);
}

function showMessage(message, type) {
    // Remove existing messages
    const existingMsg = document.querySelector('.status-message');
    if (existingMsg) existingMsg.remove();
    
    // Create new message
    const msgDiv = document.createElement('div');
    msgDiv.className = `status-message ${type}`;
    msgDiv.textContent = message;
    
    // Insert after the container's first child
    const container = document.querySelector('.container');
    if (container) {
        container.insertBefore(msgDiv, container.firstChild.nextSibling);
    }
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (msgDiv.parentNode) {
            msgDiv.remove();
        }
    }, 5000);
}

// Results page data (mock)
const mockResults = [
    { id: '1', name: 'Alice Johnson', party: 'Democratic Party', votes: 4500 },
    { id: '2', name: 'Bob Smith', party: 'Republican Party', votes: 3800 },
    { id: '3', name: 'Carol Davis', party: 'Green Party', votes: 1200 },
    { id: '4', name: 'David Wilson', party: 'Independent', votes: 800 }
];

// Initialize results page
if (window.location.pathname.includes('results.html')) {
    displayResults();
}

function displayResults() {
    const container = document.querySelector('.results-container');
    if (!container) return;
    
    const totalVotes = mockResults.reduce((sum, candidate) => sum + candidate.votes, 0);
    
    mockResults.forEach(candidate => {
        const percentage = ((candidate.votes / totalVotes) * 100).toFixed(1);
        
        const resultDiv = document.createElement('div');
        resultDiv.className = 'vote-item';
        resultDiv.innerHTML = `
            <div>
                <h3>${candidate.name}</h3>
                <p>${candidate.party}</p>
                <div class="progress-bar">
                    <div class="progress" style="width: ${percentage}%"></div>
                </div>
            </div>
            <div>
                <div class="vote-count">${candidate.votes}</div>
                <p style="text-align: center; margin-top: 5px;">${percentage}%</p>
            </div>
        `;
        
        container.appendChild(resultDiv);
    });
  let web3;
let votingContract;
let contractAddress = "PASTE_CONTRACT_ADDRESS_HERE";
let contractABI = [ PASTE_ABI_ARRAY_HERE ];

window.onload = async () => {
  if (window.ethereum) {
    web3 = new Web3(window.ethereum);
    await window.ethereum.request({ method: "eth_requestAccounts" });
  } else {
    alert("MetaMask not detected");
    return;
  }

  votingContract = new web3.eth.Contract(contractABI, contractAddress);
};
}
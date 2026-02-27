// src/frontend/web3-handler.js
class Web3Handler {
    constructor() {
        this.web3 = null;
        this.contract = null;
        this.account = null;
        this.contractAddress = null;
        this.contractABI = null;
        this.networkId = null;
        this.isConnected = false;
    }

    async init() {
        try {
            // Check if MetaMask is installed
            if (typeof window.ethereum === 'undefined') {
                throw new Error('MetaMask is not installed. Please install MetaMask to continue.');
            }

            // Create Web3 instance
            this.web3 = new Web3(window.ethereum);
            
            // Listen for account changes
            window.ethereum.on('accountsChanged', (accounts) => {
                this.handleAccountsChanged(accounts);
            });

            // Listen for chain changes
            window.ethereum.on('chainChanged', (chainId) => {
                window.location.reload();
            });

            return true;
        } catch (error) {
            console.error('Web3 initialization error:', error);
            this.showStatus('error', error.message);
            return false;
        }
    }

    async connectWallet() {
        try {
            // Request account access
            const accounts = await window.ethereum.request({ 
                method: 'eth_requestAccounts' 
            });
            
            this.account = accounts[0];
            this.isConnected = true;
            
            // Get network ID
            this.networkId = await this.web3.eth.net.getId();
            
            // Check if we're on the right network (Ganache = 1337 or 5777)
            if (this.networkId !== 1337 && this.networkId !== 5777) {
                this.showStatus('warning', 
                    `You are on network ID: ${this.networkId}. Please connect to Ganache (1337 or 5777).`);
            } else {
                this.showStatus('success', `Connected to network ID: ${this.networkId}`);
            }
            
            await this.loadContract();
            
            return {
                success: true,
                account: this.account,
                networkId: this.networkId
            };
            
        } catch (error) {
            console.error('Wallet connection error:', error);
            
            if (error.code === 4001) {
                // User rejected request
                this.showStatus('error', 'Connection rejected. Please connect your wallet to continue.');
            } else {
                this.showStatus('error', `Connection failed: ${error.message}`);
            }
            
            return { success: false, error: error.message };
        }
    }

    async loadContract() {
        try {
            // For development with Ganache
            // You'll need to update these after deployment
            
            // Contract address from Truffle deployment
            // Replace with your deployed contract address
            this.contractAddress = localStorage.getItem('contractAddress') || '0x2C5b3B6d9C8F1A4e7D2f3B6c5d8E9F0a1B2C3D4e';
            
            // Contract ABI - You'll need to get this from the compiled contract
            // This is a simplified ABI for testing
            this.contractABI = [
                {
                    "inputs": [],
                    "stateMutability": "nonpayable",
                    "type": "constructor"
                },
                {
                    "inputs": [
                        {"internalType": "string", "name": "_name", "type": "string"}
                    ],
                    "name": "addCandidate",
                    "outputs": [],
                    "stateMutability": "nonpayable",
                    "type": "function"
                },
                {
                    "inputs": [],
                    "name": "admin",
                    "outputs": [{"internalType": "address", "name": "", "type": "address"}],
                    "stateMutability": "view",
                    "type": "function"
                },
                {
                    "inputs": [],
                    "name": "candidatesCount",
                    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
                    "stateMutability": "view",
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
                    "inputs": [],
                    "name": "electionEnded",
                    "outputs": [{"internalType": "bool", "name": "", "type": "bool"}],
                    "stateMutability": "view",
                    "type": "function"
                },
                {
                    "inputs": [],
                    "name": "electionStarted",
                    "outputs": [{"internalType": "bool", "name": "", "type": "bool"}],
                    "stateMutability": "view",
                    "type": "function"
                },
                {
                    "inputs": [
                        {"internalType": "uint256", "name": "", "type": "uint256"}
                    ],
                    "name": "candidates",
                    "outputs": [
                        {"internalType": "uint256", "name": "id", "type": "uint256"},
                        {"internalType": "string", "name": "name", "type": "string"},
                        {"internalType": "uint256", "name": "voteCount", "type": "uint256"}
                    ],
                    "stateMutability": "view",
                    "type": "function"
                },
                {
                    "inputs": [],
                    "name": "getResults",
                    "outputs": [
                        {"internalType": "uint256[]", "name": "", "type": "uint256[]"},
                        {"internalType": "string[]", "name": "", "type": "string[]"},
                        {"internalType": "uint256[]", "name": "", "type": "uint256[]"}
                    ],
                    "stateMutability": "view",
                    "type": "function"
                },
                {
                    "inputs": [
                        {"internalType": "address", "name": "_voter", "type": "address"}
                    ],
                    "name": "getVoterStatus",
                    "outputs": [
                        {"internalType": "bool", "name": "", "type": "bool"},
                        {"internalType": "bool", "name": "", "type": "bool"},
                        {"internalType": "uint256", "name": "", "type": "uint256"}
                    ],
                    "stateMutability": "view",
                    "type": "function"
                },
                {
                    "inputs": [
                        {"internalType": "address", "name": "_voterAddress", "type": "address"}
                    ],
                    "name": "registerVoter",
                    "outputs": [],
                    "stateMutability": "nonpayable",
                    "type": "function"
                },
                {
                    "inputs": [],
                    "name": "startElection",
                    "outputs": [],
                    "stateMutability": "nonpayable",
                    "type": "function"
                },
                {
                    "inputs": [
                        {"internalType": "uint256", "name": "_candidateId", "type": "uint256"}
                    ],
                    "name": "vote",
                    "outputs": [],
                    "stateMutability": "nonpayable",
                    "type": "function"
                },
                {
                    "inputs": [
                        {"internalType": "address", "name": "", "type": "address"}
                    ],
                    "name": "voters",
                    "outputs": [
                        {"internalType": "bool", "name": "isRegistered", "type": "bool"},
                        {"internalType": "bool", "name": "hasVoted", "type": "bool"},
                        {"internalType": "uint256", "name": "votedCandidateId", "type": "uint256"}
                    ],
                    "stateMutability": "view",
                    "type": "function"
                }
            ];
            
            // Create contract instance
            this.contract = new this.web3.eth.Contract(
                this.contractABI,
                this.contractAddress
            );
            
            // Test contract connection
            try {
                const admin = await this.contract.methods.admin().call();
                this.showStatus('success', `Contract connected! Admin: ${admin.substring(0, 10)}...`);
                console.log('Contract connected successfully');
                return true;
            } catch (contractError) {
                this.showStatus('warning', 'Contract found but connection test failed. The contract might not be deployed.');
                return false;
            }
            
        } catch (error) {
            console.error('Contract loading error:', error);
            this.showStatus('error', `Failed to load contract: ${error.message}`);
            return false;
        }
    }

    async registerVoter(voterAddress) {
        try {
            const result = await this.contract.methods
                .registerVoter(voterAddress)
                .send({ 
                    from: this.account,
                    gas: 300000 
                });
            this.showStatus('success', `Voter registered successfully! TX: ${result.transactionHash.substring(0, 20)}...`);
            return result;
        } catch (error) {
            console.error("Registration failed:", error);
            this.showStatus('error', `Registration failed: ${error.message}`);
            throw error;
        }
    }

    async vote(candidateId) {
        try {
            const result = await this.contract.methods
                .vote(candidateId)
                .send({ 
                    from: this.account,
                    gas: 300000 
                });
            this.showStatus('success', `Vote cast successfully! TX: ${result.transactionHash.substring(0, 20)}...`);
            return result;
        } catch (error) {
            console.error("Voting failed:", error);
            this.showStatus('error', `Voting failed: ${error.message}`);
            throw error;
        }
    }

    async getResults() {
        try {
            const results = await this.contract.methods
                .getResults()
                .call();
            return results;
        } catch (error) {
            console.error("Failed to get results:", error);
            this.showStatus('error', `Failed to get results: ${error.message}`);
            throw error;
        }
    }

    async getVoterStatus(voterAddress) {
        try {
            const status = await this.contract.methods
                .getVoterStatus(voterAddress)
                .call();
            return status;
        } catch (error) {
            console.error("Failed to get voter status:", error);
            throw error;
        }
    }

    async addCandidate(name) {
        try {
            const result = await this.contract.methods
                .addCandidate(name)
                .send({ 
                    from: this.account,
                    gas: 300000 
                });
            this.showStatus('success', `Candidate "${name}" added successfully!`);
            return result;
        } catch (error) {
            console.error("Failed to add candidate:", error);
            this.showStatus('error', `Failed to add candidate: ${error.message}`);
            throw error;
        }
    }

    async startElection() {
        try {
            const result = await this.contract.methods
                .startElection()
                .send({ 
                    from: this.account,
                    gas: 300000 
                });
            this.showStatus('success', 'Election started successfully!');
            return result;
        } catch (error) {
            console.error("Failed to start election:", error);
            this.showStatus('error', `Failed to start election: ${error.message}`);
            throw error;
        }
    }

    async endElection() {
        try {
            const result = await this.contract.methods
                .endElection()
                .send({ 
                    from: this.account,
                    gas: 300000 
                });
            this.showStatus('success', 'Election ended successfully!');
            return result;
        } catch (error) {
            console.error("Failed to end election:", error);
            this.showStatus('error', `Failed to end election: ${error.message}`);
            throw error;
        }
    }

    async getCandidateCount() {
        try {
            const count = await this.contract.methods
                .candidatesCount()
                .call();
            return parseInt(count);
        } catch (error) {
            console.error("Failed to get candidate count:", error);
            return 0;
        }
    }

    async getCandidate(id) {
        try {
            const candidate = await this.contract.methods
                .candidates(id)
                .call();
            return candidate;
        } catch (error) {
            console.error("Failed to get candidate:", error);
            return null;
        }
    }

    handleAccountsChanged(accounts) {
        if (accounts.length === 0) {
            // User disconnected
            this.account = null;
            this.isConnected = false;
            this.showStatus('warning', 'Please connect your wallet.');
        } else if (accounts[0] !== this.account) {
            // Account changed
            this.account = accounts[0];
            this.showStatus('info', `Account changed to: ${this.account.substring(0, 10)}...`);
        }
    }

    showStatus(type, message) {
        const statusDiv = document.getElementById('statusMessages');
        if (!statusDiv) return;
        
        const statusElement = document.createElement('div');
        statusElement.className = `status-message ${type}`;
        statusElement.textContent = message;
        statusElement.style.cssText = `
            padding: 10px;
            margin: 10px 0;
            border-radius: 5px;
            border: 1px solid ${type === 'error' ? '#f5c6cb' : type === 'warning' ? '#ffeaa7' : '#c3e6cb'};
            background-color: ${type === 'error' ? '#f8d7da' : type === 'warning' ? '#fff3cd' : '#d4edda'};
            color: ${type === 'error' ? '#721c24' : type === 'warning' ? '#856404' : '#155724'};
        `;
        
        statusDiv.appendChild(statusElement);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (statusElement.parentNode) {
                statusElement.parentNode.removeChild(statusElement);
            }
        }, 5000);
    }

    // Helper to shorten address
    shortenAddress(address) {
        if (!address) return '';
        return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
    }
}

// Initialize global instance
let web3Handler = new Web3Handler();

// Initialize on load
window.addEventListener('load', async () => {
    await web3Handler.init();
});
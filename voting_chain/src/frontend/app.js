// src/frontend/app.js
class VotingApp {
    constructor() {
        this.web3Handler = new Web3Handler();
        this.isAdmin = false;
        this.candidates = [];
        this.electionStatus = { started: false, ended: false };
        
        this.init();
    }

    async init() {
        // Initialize event listeners
        this.setupEventListeners();
        
        // Try to connect to MetaMask
        const connected = await this.web3Handler.init();
        if (connected) {
            this.updateWalletStatus();
            await this.loadElectionData();
            
            // Check if connected account is admin
            await this.checkAdminStatus();
        }
    }

    setupEventListeners() {
        // Connect wallet button
        document.getElementById('connectWallet').addEventListener('click', async () => {
            await this.connectWallet();
        });

        // Registration form
        document.getElementById('registrationForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.registerVoter();
        });

        // Refresh results
        document.getElementById('refreshResults').addEventListener('click', async () => {
            await this.loadResults();
        });

        // Admin controls
        document.getElementById('startElection')?.addEventListener('click', async () => {
            await this.startElection();
        });

        document.getElementById('endElection')?.addEventListener('click', async () => {
            await this.endElection();
        });

        document.getElementById('addCandidate')?.addEventListener('click', async () => {
            await this.addCandidate();
        });
    }

    async connectWallet() {
        try {
            const connected = await this.web3Handler.init();
            if (connected) {
                this.updateWalletStatus();
                await this.loadElectionData();
                await this.checkAdminStatus();
                this.showMessage('Wallet connected successfully!', 'success');
            }
        } catch (error) {
            this.showMessage('Failed to connect wallet: ' + error.message, 'error');
        }
    }

    updateWalletStatus() {
        const account = this.web3Handler.account;
        const accountElement = document.getElementById('account');
        if (account) {
            const shortAddress = account.substring(0, 6) + '...' + account.substring(38);
            accountElement.textContent = `Connected: ${shortAddress}`;
            accountElement.className = 'connected';
        } else {
            accountElement.textContent = 'Not Connected';
            accountElement.className = '';
        }
    }

    async registerVoter() {
        const name = document.getElementById('name').value;
        const aadhaar = document.getElementById('aadhaar').value;
        const dob = document.getElementById('dob').value;

        try {
            // First register with backend (off-chain verification)
            const response = await fetch('http://localhost:3001/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    aadhaarNumber: aadhaar,
                    dob,
                    walletAddress: this.web3Handler.account
                })
            });

            const data = await response.json();

            if (data.success) {
                // Now register on blockchain (admin would do this in real scenario)
                // For demo, we'll simulate admin registration
                this.showMessage('Registration successful! Admin will verify your registration.', 'success');
                
                // Reset form
                document.getElementById('registrationForm').reset();
            } else {
                this.showMessage('Registration failed: ' + data.error, 'error');
            }
        } catch (error) {
            this.showMessage('Registration failed: ' + error.message, 'error');
        }
    }

    async loadElectionData() {
        try {
            // Load election status from backend
            const response = await fetch('http://localhost:3001/api/election-status');
            this.electionStatus = await response.json();
            
            // Load candidates and display voting section if election started
            if (this.electionStatus.started && !this.electionStatus.ended) {
                await this.loadCandidates();
                this.showVotingSection();
            }
            
            // Load results
            await this.loadResults();
            
        } catch (error) {
            console.error('Failed to load election data:', error);
        }
    }

    async loadCandidates() {
        try {
            // In real implementation, get from contract
            // For demo, we'll use mock data
            this.candidates = [
                { id: 1, name: 'John Doe', voteCount: 0 },
                { id: 2, name: 'Jane Smith', voteCount: 0 },
                { id: 3, name: 'Robert Johnson', voteCount: 0 }
            ];
            
            this.displayCandidates();
        } catch (error) {
            console.error('Failed to load candidates:', error);
        }
    }

    displayCandidates() {
        const candidatesList = document.getElementById('candidatesList');
        candidatesList.innerHTML = '';
        
        this.candidates.forEach(candidate => {
            const candidateDiv = document.createElement('div');
            candidateDiv.className = 'candidate';
            candidateDiv.innerHTML = `
                <div>
                    <h3>${candidate.name}</h3>
                    <p>ID: ${candidate.id}</p>
                </div>
                <button class="btn vote-btn" onclick="app.castVote(${candidate.id})">
                    Vote
                </button>
            `;
            candidatesList.appendChild(candidateDiv);
        });
    }

    async castVote(candidateId) {
        try {
            // Verify voter is registered first
            const response = await fetch('http://localhost:3001/api/verify-voter', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    walletAddress: this.web3Handler.account
                })
            });

            const data = await response.json();
            
            if (!data.verified) {
                this.showMessage('You are not registered to vote!', 'error');
                return;
            }

            // Check if already voted on blockchain
            const voterStatus = await this.web3Handler.getVoterStatus(this.web3Handler.account);
            if (voterStatus && voterStatus[1]) { // hasVoted
                this.showMessage('You have already voted!', 'error');
                return;
            }

            // Cast vote on blockchain
            const result = await this.web3Handler.vote(candidateId);
            this.showMessage('Vote cast successfully! Transaction: ' + result.transactionHash, 'success');
            
            // Refresh results
            await this.loadResults();
            
            // Disable voting for this user
            this.disableVoting();
            
        } catch (error) {
            this.showMessage('Voting failed: ' + error.message, 'error');
        }
    }

    async loadResults() {
        try {
            const results = await this.web3Handler.getResults();
            const resultsDiv = document.getElementById('results');
            
            if (results && results[0].length > 0) {
                let html = '<div class="results">';
                const totalVotes = results[2].reduce((a, b) => a + parseInt(b), 0);
                
                for (let i = 0; i < results[0].length; i++) {
                    const voteCount = parseInt(results[2][i]);
                    const percentage = totalVotes > 0 ? (voteCount / totalVotes * 100).toFixed(1) : 0;
                    
                    html += `
                        <div class="result-item">
                            <div style="display: flex; justify-content: space-between;">
                                <strong>${results[1][i]}</strong>
                                <span>${voteCount} votes (${percentage}%)</span>
                            </div>
                            <div class="progress-bar">
                                <div class="progress" style="width: ${percentage}%"></div>
                            </div>
                        </div>
                    `;
                }
                
                html += `<p style="margin-top: 20px; text-align: center;"><strong>Total Votes: ${totalVotes}</strong></p>`;
                html += '</div>';
                resultsDiv.innerHTML = html;
            } else {
                resultsDiv.innerHTML = '<p>No votes cast yet.</p>';
            }
        } catch (error) {
            console.error('Failed to load results:', error);
        }
    }

    async checkAdminStatus() {
        // Check if connected wallet is admin
        // For demo, we'll check against a hardcoded admin address
        const adminAddress = '0x...'; // Replace with your admin address
        
        if (this.web3Handler.account && this.web3Handler.account.toLowerCase() === adminAddress.toLowerCase()) {
            this.isAdmin = true;
            document.getElementById('adminPanel').style.display = 'block';
        }
    }

    async startElection() {
        try {
            await this.web3Handler.startElection();
            this.showMessage('Election started!', 'success');
            await this.loadElectionData();
        } catch (error) {
            this.showMessage('Failed to start election: ' + error.message, 'error');
        }
    }

    async endElection() {
        try {
            await this.web3Handler.endElection();
            this.showMessage('Election ended!', 'success');
            await this.loadElectionData();
        } catch (error) {
            this.showMessage('Failed to end election: ' + error.message, 'error');
        }
    }

    async addCandidate() {
        const name = document.getElementById('candidateName').value;
        if (!name) {
            this.showMessage('Please enter candidate name', 'error');
            return;
        }

        try {
            await this.web3Handler.addCandidate(name);
            this.showMessage('Candidate added!', 'success');
            document.getElementById('candidateName').value = '';
            await this.loadCandidates();
        } catch (error) {
            this.showMessage('Failed to add candidate: ' + error.message, 'error');
        }
    }

    showVotingSection() {
        document.getElementById('votingSection').style.display = 'block';
    }

    disableVoting() {
        const voteButtons = document.querySelectorAll('.vote-btn');
        voteButtons.forEach(btn => {
            btn.disabled = true;
            btn.textContent = 'Already Voted';
        });
    }

    showMessage(message, type) {
        const resultDiv = document.getElementById('votingResult');
        resultDiv.textContent = message;
        resultDiv.className = type;
        resultDiv.style.display = 'block';
        
        setTimeout(() => {
            resultDiv.style.display = 'none';
        }, 5000);
    }
}

// Initialize the app when page loads
let app;
window.onload = () => {
    app = new VotingApp();
    window.app = app; // Make app available globally for button clicks
};


// src/backend/database.js
class Database {
    constructor() {
        this.voters = new Map();
        this.votes = new Map();
    }
    
    registerVoter(voterData) {
        const voterId = Date.now().toString();
        this.voters.set(voterId, voterData);
        return voterId;
    }
    
    getVoterByWallet(walletAddress) {
        for (let [id, voter] of this.voters) {
            if (voter.walletAddress === walletAddress) {
                return { id, ...voter };
            }
        }
        return null;
    }
    
    isVoterRegistered(aadhaarNumber) {
        // Check if aadhaar already exists
        return Array.from(this.voters.values())
            .some(voter => voter.hashedAadhaar === 
                require('crypto').createHash('sha256')
                    .update(aadhaarNumber)
                    .digest('hex')
            );
    }
    
    getTotalVoters() {
        return this.voters.size;
    }
    
    getRegisteredVotersCount() {
        return this.voters.size;
    }
}

module.exports = Database;
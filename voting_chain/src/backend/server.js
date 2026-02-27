// src/backend/server.js
const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const Database = require('./database');
const Auth = require('./auth');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Simulated Aadhaar/Biometric database
const db = new Database();
const auth = new Auth();

// Voter Registration Endpoint
app.post('/api/register', async (req, res) => {
    try {
        const { name, aadhaarNumber, dob, walletAddress } = req.body;
        
        // Simulate Aadhaar verification
        if (!auth.verifyAadhaar(aadhaarNumber, name, dob)) {
            return res.status(400).json({ error: 'Aadhaar verification failed' });
        }
        
        // Check if already registered
        if (db.isVoterRegistered(aadhaarNumber)) {
            return res.status(400).json({ error: 'Voter already registered' });
        }
        
        // Hash sensitive data
        const hashedAadhaar = crypto.createHash('sha256')
            .update(aadhaarNumber)
            .digest('hex');
        
        // Store voter data (off-chain)
        const voterId = db.registerVoter({
            name,
            hashedAadhaar,
            dob,
            walletAddress,
            registeredAt: new Date(),
            isVerified: true
        });
        
        res.json({ 
            success: true, 
            message: 'Registration successful',
            voterId,
            walletAddress
        });
        
    } catch (error) {
        res.status(500).json({ error: 'Registration failed' });
    }
});

// Voter Verification Endpoint
app.post('/api/verify-voter', async (req, res) => {
    try {
        const { walletAddress } = req.body;
        
        const voter = db.getVoterByWallet(walletAddress);
        if (!voter) {
            return res.status(404).json({ verified: false });
        }
        
        res.json({ 
            verified: true,
            name: voter.name,
            isRegistered: true
        });
        
    } catch (error) {
        res.status(500).json({ error: 'Verification failed' });
    }
});

// Get Election Status
app.get('/api/election-status', (req, res) => {
    res.json({
        started: true,
        ended: false,
        totalVoters: db.getTotalVoters(),
        registeredVoters: db.getRegisteredVotersCount()
    });
});

app.listen(PORT, () => {
    console.log(`Backend server running on port ${PORT}`);
});
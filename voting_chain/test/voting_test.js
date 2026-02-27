// test/voting.test.js
const Voting = artifacts.require("Voting");

contract("Voting", (accounts) => {
    let votingInstance;
    const admin = accounts[0];
    const voter1 = accounts[1];
    const voter2 = accounts[2];

    beforeEach(async () => {
        votingInstance = await Voting.new({ from: admin });
    });

    it("should initialize with correct admin", async () => {
        const contractAdmin = await votingInstance.admin();
        assert.equal(contractAdmin, admin, "Admin should be set correctly");
    });

    it("should add candidates", async () => {
        await votingInstance.addCandidate("Candidate 1", { from: admin });
        await votingInstance.addCandidate("Candidate 2", { from: admin });
        
        const candidate1 = await votingInstance.candidates(1);
        const candidate2 = await votingInstance.candidates(2);
        
        assert.equal(candidate1.name, "Candidate 1", "Candidate 1 should be added");
        assert.equal(candidate2.name, "Candidate 2", "Candidate 2 should be added");
    });

    it("should register voters", async () => {
        await votingInstance.registerVoter(voter1, { from: admin });
        
        const voter = await votingInstance.voters(voter1);
        assert.equal(voter.isRegistered, true, "Voter should be registered");
    });

    it("should allow voting", async () => {
        // Setup
        await votingInstance.addCandidate("Candidate 1", { from: admin });
        await votingInstance.registerVoter(voter1, { from: admin });
        await votingInstance.startElection({ from: admin });
        
        // Vote
        await votingInstance.vote(1, { from: voter1 });
        
        // Check vote count
        const candidate = await votingInstance.candidates(1);
        const voter = await votingInstance.voters(voter1);
        
        assert.equal(candidate.voteCount, 1, "Vote should be counted");
        assert.equal(voter.hasVoted, true, "Voter should be marked as voted");
    });

    it("should prevent double voting", async () => {
        // Setup
        await votingInstance.addCandidate("Candidate 1", { from: admin });
        await votingInstance.registerVoter(voter1, { from: admin });
        await votingInstance.startElection({ from: admin });
        
        // First vote should succeed
        await votingInstance.vote(1, { from: voter1 });
        
        // Second vote should fail
        try {
            await votingInstance.vote(1, { from: voter1 });
            assert.fail("Should have thrown error");
        } catch (error) {
            assert.include(error.message, "Already voted", "Should prevent double voting");
        }
    });
});
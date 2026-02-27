pragma solidity ^0.8.0;

contract Voting {
    address public admin;
    
    struct Candidate {
        uint id;
        string name;
        uint voteCount;
    }
    
    struct Voter {
        bool isRegistered;
        bool hasVoted;
        uint votedCandidateId;
    }
    
    mapping(uint => Candidate) public candidates;
    mapping(address => Voter) public voters;
    
    uint public candidatesCount;
    bool public electionStarted;
    bool public electionEnded;
    
    event VoterRegistered(address voter);
    event VoteCast(address voter, uint candidateId);
    event ElectionStarted();
    event ElectionEnded();
    
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }
    
    modifier electionOngoing() {
        require(electionStarted && !electionEnded, "Election is not active");
        _;
    }
    
    constructor() {
        admin = msg.sender;
        candidatesCount = 0;
        electionStarted = false;
        electionEnded = false;
    }
    
    // Admin functions
    function startElection() public onlyAdmin {
        require(!electionStarted, "Election already started");
        electionStarted = true;
        emit ElectionStarted();
    }
    
    function endElection() public onlyAdmin {
        require(electionStarted && !electionEnded, "Election not active");
        electionEnded = true;
        emit ElectionEnded();
    }
    
    function addCandidate(string memory _name) public onlyAdmin {
        require(!electionStarted, "Cannot add candidates after election starts");
        candidatesCount++;
        candidates[candidatesCount] = Candidate(candidatesCount, _name, 0);
    }
    
    // Voter registration
    function registerVoter(address _voterAddress) public onlyAdmin {
        require(!voters[_voterAddress].isRegistered, "Voter already registered");
        voters[_voterAddress] = Voter(true, false, 0);
        emit VoterRegistered(_voterAddress);
    }
    
    // Voting function
    function vote(uint _candidateId) public electionOngoing {
        require(voters[msg.sender].isRegistered, "Voter not registered");
        require(!voters[msg.sender].hasVoted, "Already voted");
        require(_candidateId > 0 && _candidateId <= candidatesCount, "Invalid candidate");
        
        candidates[_candidateId].voteCount++;
        voters[msg.sender].hasVoted = true;
        voters[msg.sender].votedCandidateId = _candidateId;
        
        emit VoteCast(msg.sender, _candidateId);
    }
    
    // Get results
    function getResults() public view returns (uint[] memory, string[] memory, uint[] memory) {
        uint[] memory ids = new uint[](candidatesCount);
        string[] memory names = new string[](candidatesCount);
        uint[] memory votes = new uint[](candidatesCount);
        
        for(uint i = 1; i <= candidatesCount; i++) {
            ids[i-1] = candidates[i].id;
            names[i-1] = candidates[i].name;
            votes[i-1] = candidates[i].voteCount;
        }
        
        return (ids, names, votes);
    }
    
    // Get voter status
    function getVoterStatus(address _voter) public view returns (bool, bool, uint) {
        return (
            voters[_voter].isRegistered,
            voters[_voter].hasVoted,
            voters[_voter].votedCandidateId
        );
    }
}
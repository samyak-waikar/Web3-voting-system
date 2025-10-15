// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

contract Voting is Ownable {
    
    enum State { Ready, Voting, Closed }
    State public currentState;

    string[] public candidates;
    mapping(string => uint256) public votesReceived;
    mapping(address => bool) public hasVoted;

    constructor(string[] memory _candidates, address initialOwner) Ownable(initialOwner) {
        candidates = _candidates;
        currentState = State.Ready; // Start in Ready state
    }

    function startVoting() public onlyOwner {
        require(currentState == State.Ready, "Voting has already been started or completed.");
        currentState = State.Voting;
    }

    function endVoting() public onlyOwner {
        require(currentState == State.Voting, "Voting is not currently active.");
        currentState = State.Closed;
    }

    function vote(string memory candidate) public {
        require(currentState == State.Voting, "Voting is not active.");
        require(!hasVoted[msg.sender], "You have already voted.");
        
        bool valid = false;
        for (uint i = 0; i < candidates.length; i++) {
            if (keccak256(bytes(candidates[i])) == keccak256(bytes(candidate))) {
                valid = true;
            }
        }
        require(valid, "Invalid candidate.");
        
        votesReceived[candidate] += 1;
        hasVoted[msg.sender] = true;
    }

    function getVotes(string memory candidate) public view returns (uint256) {
        return votesReceived[candidate];
    }
}
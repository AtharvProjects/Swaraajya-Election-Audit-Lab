
# BlockVote

A secure, transparent voting system powered by blockchain technology.

## Features

- **Blockchain-based voting**: Secure, tamper-proof vote recording using Ethereum blockchain
- **Admin Dashboard**: Manage candidates, parties, and voters
- **Real-time Results**: View election results with visual charts
- **Voter Authentication**: Secure login with Aadhaar verification
- **Responsive Design**: Works on desktop and mobile devices

## Quick Start

To run this project locally:

1. Clone this repository
2. Install dependencies with `npm install`
3. Start the dev server with `npm run dev`

## Blockchain Integration Guide

This application uses Ethereum blockchain for voting. Follow these steps to set up the blockchain integration locally:

### Prerequisites

1. **Install MetaMask**: Download and install the [MetaMask extension](https://metamask.io/download/) for your browser
2. **Install Ganache**: Download [Ganache](https://trufflesuite.com/ganache/) for a local blockchain environment
3. **Install Truffle**: Install Truffle globally with `npm install -g truffle`

### Setting Up Local Blockchain

1. **Launch Ganache**:
   - Start Ganache and create a new workspace
   - Ensure it runs at the default URL: `HTTP://127.0.0.1:7545`
   - Note your Network ID (typically 5777 or 1337)

2. **Configure MetaMask**:
   - Add a new network in MetaMask with:
     - Network Name: `Ganache Local`
     - RPC URL: `http://127.0.0.1:7545`
     - Chain ID: `1337` (or match what Ganache shows)
     - Currency Symbol: `ETH`
   - Import a Ganache account to MetaMask:
     - In Ganache, click the key icon next to an account to copy its private key
     - In MetaMask, click your account icon > "Import Account"
     - Paste the private key and click "Import"

### Deploying the Smart Contract

1. **Create Contract Directory**:
   ```bash
   mkdir -p blockchain/contracts
   cd blockchain
   truffle init
   ```

2. **Create Voting Contract**:
   Create `contracts/Voting.sol`:

   ```solidity
   // SPDX-License-Identifier: MIT
   pragma solidity ^0.8.0;

   contract Voting {
       // Struct for candidate data
       struct Candidate {
           uint id;
           string name;
           string party;
           uint voteCount;
       }

       // Store accounts that have voted
       mapping(address => bool) public voters;
       
       // Store Candidates
       mapping(uint => Candidate) public candidates;
       
       // Store Candidates Count
       uint public candidatesCount;
       
       // Store total votes
       uint public totalVotes;
       
       // Event triggered when a vote is cast
       event votedEvent(uint indexed _candidateId);

       // Constructor to initialize candidates
       constructor() {
           addCandidate("John Smith", "Democratic Party");
           addCandidate("Jane Doe", "Republican Party");
           addCandidate("Alex Johnson", "Green Party");
       }

       // Add a candidate
       function addCandidate(string memory _name, string memory _party) private {
           candidatesCount++;
           candidates[candidatesCount] = Candidate(candidatesCount, _name, _party, 0);
       }

       // Cast a vote
       function vote(uint _candidateId) public {
           // Check if voter hasn't voted before
           require(!voters[msg.sender], "You have already voted");
           
           // Check if candidate exists
           require(_candidateId > 0 && _candidateId <= candidatesCount, "Invalid candidate");

           // Record that voter has voted
           voters[msg.sender] = true;
           
           // Update candidate vote count
           candidates[_candidateId].voteCount++;
           
           // Update total votes
           totalVotes++;
           
           // Trigger voted event
           emit votedEvent(_candidateId);
       }

       // Get a specific candidate
       function getCandidate(uint _candidateId) public view returns (uint id, string memory name, string memory party, uint voteCount) {
           require(_candidateId > 0 && _candidateId <= candidatesCount, "Invalid candidate");
           Candidate memory c = candidates[_candidateId];
           return (c.id, c.name, c.party, c.voteCount);
       }

       // Get total candidates
       function getCandidatesCount() public view returns (uint) {
           return candidatesCount;
       }

       // Get total votes
       function getTotalVotes() public view returns (uint) {
           return totalVotes;
       }

       // Check if an address has voted
       function hasVoted(address _voter) public view returns (bool) {
           return voters[_voter];
       }
   }
   ```

3. **Configure Truffle**:
   Edit `truffle-config.js`:

   ```javascript
   module.exports = {
     networks: {
       development: {
         host: "127.0.0.1",
         port: 7545,
         network_id: "*", // Match any network id
       },
     },
     compilers: {
       solc: {
         version: "0.8.17",
       },
     },
   };
   ```

4. **Create Migration**:
   Create `migrations/2_deploy_voting.js`:

   ```javascript
   const Voting = artifacts.require("Voting");

   module.exports = function(deployer) {
     deployer.deploy(Voting);
   };
   ```

5. **Compile and Deploy**:
   ```bash
   truffle compile
   truffle migrate --reset
   ```

6. **Note the Contract Address**:
   After deployment, note the contract address from the console output.

### Connecting the App to the Blockchain

1. **Update Contract Address**:
   Edit `src/services/blockchainService.ts`:

   ```typescript
   // Update this with your deployed contract address
   const VOTING_CONTRACT_ADDRESS = '0x...'; // Replace with your contract address
   ```

2. **Optional: Update ABI**:
   For a more accurate interface, update the `VOTING_ABI` in `blockchainService.ts` with your compiled contract ABI from `blockchain/build/contracts/Voting.json`.

### Testing the Integration

1. Start your application:
   ```bash
   npm run dev
   ```

2. Connect to MetaMask and test the voting process:
   - Navigate to the Voter Dashboard
   - Connect your wallet
   - Cast a vote for a candidate
   - Confirm the transaction in MetaMask

## Troubleshooting

- **MetaMask not connecting**: Ensure Ganache is running and MetaMask is connected to the correct network
- **Transaction failures**: Check the console for error messages
- **Contract interaction errors**: Verify the contract address and ABI match your deployed contract
- **Reset account**: If you've already voted, try resetting your MetaMask account (Settings → Advanced → Reset Account)

## License

MIT

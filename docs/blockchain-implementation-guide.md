
# BlockVote Blockchain Implementation Guide

This guide provides detailed instructions for implementing the blockchain voting functionality in BlockVote using Ganache (local blockchain) and MetaMask.

## Prerequisites

Before beginning, ensure you have:

- [Node.js](https://nodejs.org/) (v16 or later)
- [Ganache](https://trufflesuite.com/ganache/) - Local blockchain for development
- [MetaMask](https://metamask.io/) - Browser extension wallet
- [Truffle](https://trufflesuite.com/truffle/) - Development framework for Ethereum

## Step 1: Install Development Tools

```bash
# Install Truffle globally
npm install -g truffle

# Install project dependencies
npm install web3 @truffle/contract
```

## Step 2: Set Up Ganache

1. **Download and Install Ganache**
   - Visit [Ganache](https://trufflesuite.com/ganache/) and download the version for your operating system
   - Install and launch Ganache

2. **Create a New Workspace**
   - Click "New Workspace"
   - Give it a name (e.g., "BlockVote")
   - Under "Server" tab, ensure it runs at `HTTP://127.0.0.1:7545` (default port)
   - Click "Save Workspace"

3. **Note Important Information**
   - You'll see 10 test accounts with 100 ETH each
   - Note the RPC Server address (typically `HTTP://127.0.0.1:7545`)
   - The Network ID (typically `5777` or `1337`)

## Step 3: Set Up MetaMask

1. **Install MetaMask Extension**
   - Add MetaMask to your browser from [metamask.io](https://metamask.io/)
   - Create a new wallet following the prompts

2. **Connect MetaMask to Ganache**
   - Click the network dropdown at the top of MetaMask
   - Select "Add Network" or "Add Network manually"
   - Fill in the details:
     - Network Name: `Ganache Local`
     - New RPC URL: `http://127.0.0.1:7545` (from Ganache)
     - Chain ID: `1337` (or match what Ganache shows)
     - Currency Symbol: `ETH`
   - Click "Save"

3. **Import a Ganache Account to MetaMask**
   - In Ganache, click the key icon next to an account to view its private key
   - In MetaMask, click your account icon > "Import Account"
   - Paste the private key and click "Import"

## Step 4: Create the Smart Contract

1. **Initialize a Truffle Project**
   ```bash
   # Create a directory for your smart contracts
   mkdir -p blockchain/contracts
   cd blockchain
   
   # Initialize a new Truffle project
   truffle init
   ```

2. **Create the Voting Contract**
   Create a file `contracts/Voting.sol`:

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
   }
   ```

3. **Configure Truffle**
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

## Step 5: Compile and Deploy the Contract

1. **Compile the Contract**
   ```bash
   # In the blockchain directory
   truffle compile
   ```

2. **Create a Migration Script**
   Create a file `migrations/2_deploy_voting.js`:

   ```javascript
   const Voting = artifacts.require("Voting");

   module.exports = function(deployer) {
     deployer.deploy(Voting);
   };
   ```

3. **Deploy to Ganache**
   ```bash
   # Make sure Ganache is running
   truffle migrate --reset
   ```

4. **Note the Contract Address**
   After deployment, Truffle will output the contract's address. Make a note of this address, it will look something like:
   ```
   > contract address:    0x5B38Da6a701c568545dCfcB03FcB875f56beddC4
   ```

## Step 6: Update BlockchainService

1. **Update the Contract Address**
   Edit `src/services/blockchainService.ts` and replace the contract address:

   ```typescript
   // Replace this with your deployed contract address
   const VOTING_CONTRACT_ADDRESS = '0x5B38Da6a701c568545dCfcB03FcB875f56beddC4';
   ```

2. **Update the ABI (Optional)**
   For a more accurate interface, you can replace the mock ABI with your compiled contract ABI:
   - Copy the ABI from `blockchain/build/contracts/Voting.json`
   - Replace the `VOTING_ABI` in `blockchainService.ts`

## Step 7: Test the Implementation

1. **Start Your Application**
   ```bash
   npm run dev
   ```

2. **Connect to MetaMask**
   - Navigate to the Cast Vote page
   - Click "Connect Wallet" 
   - Confirm the MetaMask connection when prompted

3. **Cast a Vote**
   - Select a candidate
   - Click "Vote for this candidate"
   - Confirm the transaction in MetaMask
   - Wait for the transaction to be mined
   - You should see a confirmation message with the transaction hash

## Troubleshooting

### MetaMask Connection Issues
- Ensure Ganache is running
- Verify network settings in MetaMask match Ganache (especially RPC URL and Chain ID)
- Try resetting your MetaMask account (Settings → Advanced → Reset Account)

### Contract Interaction Errors
- Check that the contract address in `blockchainService.ts` matches your deployed contract
- Verify the ABI matches your compiled contract
- Ensure you have sufficient ETH in your MetaMask account for gas fees

### Transaction Failures
- Look for error messages in the browser console
- Check if you've already voted from the same account (the contract prevents double voting)
- Verify the candidate ID is valid

## Next Steps for Production

For a production environment, you would:
1. Deploy the contract to a test network (Sepolia, Mumbai) or mainnet
2. Update the contract address and network settings
3. Implement additional security measures
4. Optimize gas costs
5. Add more comprehensive error handling

This completes the blockchain implementation for BlockVote!

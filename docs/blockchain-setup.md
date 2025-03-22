
# Blockchain Setup with Ganache and MetaMask

This guide will help you set up a local blockchain environment for BlockVote using Ganache and MetaMask.

## Step 1: Install and Configure Ganache

### Download and Install Ganache
- Visit [Ganache](https://trufflesuite.com/ganache/) and download the appropriate version for your OS
- Install and launch Ganache

### Create a New Workspace
- Open Ganache and click on "New Workspace"
- Give your workspace a name (e.g., "BlockVote")
- Configure the server to run on `HTTP://127.0.0.1:7545` (default)
- Click "Save Workspace"

### Verify Accounts
- Ganache will create 10 test accounts with 100 ETH each
- These accounts will be used for development and testing

## Step 2: Install and Configure MetaMask

### Install MetaMask
- Visit [MetaMask](https://metamask.io/) and add the extension to your browser
- Set up a new MetaMask wallet following the instructions

### Connect MetaMask to Ganache
- Click on the MetaMask extension icon in your browser
- Click on the network dropdown at the top (default is "Ethereum Mainnet")
- Click "Add Network"
- Fill in the details:
  - Network Name: `Ganache Local`
  - New RPC URL: `http://127.0.0.1:7545`
  - Chain ID: `1337`
  - Currency Symbol: `ETH`
- Click "Save"

### Import a Ganache Account to MetaMask
- In Ganache, click on the key icon next to any account to reveal its private key
- In MetaMask, click on your account icon > "Import Account"
- Paste the private key from Ganache
- Click "Import"

## Step 3: Set Up the Smart Contract for Voting

### Install Required Blockchain Development Tools
```sh
npm install --save-dev truffle @truffle/hdwallet-provider
```

### Initialize Truffle Project
```sh
npx truffle init
```

### Create the Voting Smart Contract
Create a file `contracts/Voting.sol`:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Voting {
    // Structure for a candidate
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
    
    // Event triggered when a new vote is cast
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

### Create Truffle Configuration
Create a file `truffle-config.js`:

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

### Compile and Deploy Smart Contract
```sh
npx truffle compile
npx truffle migrate --reset
```

## Step 4: Create a Blockchain Service for Your App

Create a file `src/services/blockchainService.ts`:

```typescript
import Web3 from 'web3';
import { AbiItem } from 'web3-utils';
import VotingContract from '../../build/contracts/Voting.json';

class BlockchainService {
  private web3: Web3 | null = null;
  private contract: any = null;
  private contractAddress: string = '';

  async init() {
    if (window.ethereum) {
      try {
        // Request account access
        await window.ethereum.request({ method: 'eth_requestAccounts' });
        
        this.web3 = new Web3(window.ethereum);
        const networkId = await this.web3.eth.net.getId();
        
        // Get the contract address from the built contract
        const deployedNetwork = (VotingContract.networks as any)[networkId];
        
        if (!deployedNetwork) {
          throw new Error('Smart contract not deployed to detected network');
        }
        
        this.contractAddress = deployedNetwork.address;
        this.contract = new this.web3.eth.Contract(
          VotingContract.abi as AbiItem[],
          this.contractAddress
        );
        
        return true;
      } catch (error) {
        console.error('Error initializing Web3:', error);
        return false;
      }
    } else {
      console.error('Please install MetaMask!');
      return false;
    }
  }

  async castVote(candidateId: number) {
    if (!this.web3 || !this.contract) {
      throw new Error('Blockchain service not initialized');
    }
    
    try {
      const accounts = await this.web3.eth.getAccounts();
      const result = await this.contract.methods.vote(candidateId).send({ from: accounts[0] });
      return result.transactionHash;
    } catch (error) {
      console.error('Error casting vote:', error);
      throw error;
    }
  }

  async getCandidates() {
    if (!this.web3 || !this.contract) {
      throw new Error('Blockchain service not initialized');
    }
    
    try {
      const candidatesCount = await this.contract.methods.candidatesCount().call();
      const candidates = [];
      
      for (let i = 1; i <= candidatesCount; i++) {
        const candidate = await this.contract.methods.candidates(i).call();
        candidates.push({
          id: candidate.id,
          name: candidate.name,
          party: candidate.party,
          voteCount: candidate.voteCount
        });
      }
      
      return candidates;
    } catch (error) {
      console.error('Error getting candidates:', error);
      throw error;
    }
  }

  async hasVoted(address: string) {
    if (!this.web3 || !this.contract) {
      throw new Error('Blockchain service not initialized');
    }
    
    try {
      return await this.contract.methods.voters(address).call();
    } catch (error) {
      console.error('Error checking if voter has voted:', error);
      throw error;
    }
  }

  async getTotalVotes() {
    if (!this.web3 || !this.contract) {
      throw new Error('Blockchain service not initialized');
    }
    
    try {
      return await this.contract.methods.totalVotes().call();
    } catch (error) {
      console.error('Error getting total votes:', error);
      throw error;
    }
  }

  getContractAddress() {
    return this.contractAddress;
  }
}

export const blockchainService = new BlockchainService();
export default blockchainService;
```

## Step 5: Integrate Web3.js into Your React App

Install Web3.js:

```sh
npm install web3 @truffle/contract
```

Add the following types to your project (in a file like `src/types/global.d.ts`):

```typescript
interface Window {
  ethereum: any;
}
```

Update your CastVote component to use the blockchain service.

Your blockchain environment is now set up and integrated with your BlockVote application!

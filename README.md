
# BlockVote - Blockchain-based E-Voting System

BlockVote is a secure, transparent, and user-friendly e-voting platform built on blockchain technology. It provides an immutable record of all votes cast, ensuring the integrity of the electoral process.

## Project info

**URL**: https://lovable.dev/projects/7ccee7af-6581-4dc8-ba6d-8852650d9279

## Demo

Visit our [live demo](https://lovable.dev/projects/7ccee7af-6581-4dc8-ba6d-8852650d9279) to explore BlockVote's features.

## Features

- **Secure Voting**: Every vote is encrypted and stored securely on the blockchain
- **Immutable Records**: Once cast, votes cannot be altered or tampered with
- **Real-time Results**: View election results as they happen with full transparency
- **Admin Dashboard**: Manage elections, candidates, and voters
- **Voter Portal**: Simple interface for voters to cast their ballots

## Step-by-Step Setup Guide

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or newer)
- [npm](https://www.npmjs.com/) (v7 or newer)
- Git
- [Ganache](https://trufflesuite.com/ganache/) (for local blockchain)
- [MetaMask](https://metamask.io/) browser extension
- A free Supabase account (for the database)

### 1. Clone the Repository

```sh
# Clone the repository using the project's Git URL
git clone https://github.com/yourusername/blockvote.git

# Navigate to the project directory
cd blockvote
```

### 2. Install Dependencies

```sh
# Install the necessary dependencies
npm install
```

### 3. Set Up a Free Supabase Database

1. **Create a Supabase Account**:
   - Go to [Supabase](https://supabase.io/) and sign up for a free account
   - Create a new project and note down your project URL and anon key

2. **Set Up Your Database Tables**:

   Create the following tables in your Supabase dashboard:

   **Users Table**:
   ```sql
   CREATE TABLE users (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     email TEXT UNIQUE NOT NULL,
     password TEXT NOT NULL,
     role TEXT NOT NULL DEFAULT 'voter',
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     last_login TIMESTAMP WITH TIME ZONE
   );
   ```

   **Parties Table**:
   ```sql
   CREATE TABLE parties (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     name TEXT NOT NULL,
     logo_url TEXT,
     description TEXT,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );
   ```

   **Candidates Table**:
   ```sql
   CREATE TABLE candidates (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     name TEXT NOT NULL,
     party_id UUID REFERENCES parties(id),
     position TEXT NOT NULL,
     bio TEXT,
     photo_url TEXT,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );
   ```

   **Votes Table**:
   ```sql
   CREATE TABLE votes (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     voter_id UUID REFERENCES users(id),
     candidate_id UUID REFERENCES candidates(id),
     timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     hash TEXT NOT NULL,
     blockchain_tx_hash TEXT  -- New field to store blockchain transaction hash
   );
   ```

3. **Set Up Authentication**:
   - In your Supabase dashboard, go to Authentication > Settings
   - Enable Email auth provider
   - Configure other settings as needed

### 4. Connect Your Project to Supabase

1. Create a `.env.local` file in the root of your project with the following content:

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Replace `your_supabase_project_url` and `your_supabase_anon_key` with the values from your Supabase project.

### 5. Install the Supabase Client

```sh
npm install @supabase/supabase-js
```

### 6. Create a Supabase Client File

Create a file `src/lib/supabase.ts`:

```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

### 7. Set Up Local Blockchain with Ganache

#### Install and Configure Ganache

1. **Download and Install Ganache**:
   - Visit [Ganache](https://trufflesuite.com/ganache/) and download the appropriate version for your OS
   - Install and launch Ganache

2. **Create a New Workspace**:
   - Open Ganache and click on "New Workspace"
   - Give your workspace a name (e.g., "BlockVote")
   - Configure the server to run on `HTTP://127.0.0.1:7545` (default)
   - Click "Save Workspace"

3. **Verify Accounts**:
   - Ganache will create 10 test accounts with 100 ETH each
   - These accounts will be used for development and testing

#### Install and Configure MetaMask

1. **Install MetaMask**:
   - Visit [MetaMask](https://metamask.io/) and add the extension to your browser
   - Set up a new MetaMask wallet following the instructions

2. **Connect MetaMask to Ganache**:
   - Click on the MetaMask extension icon in your browser
   - Click on the network dropdown at the top (default is "Ethereum Mainnet")
   - Click "Add Network"
   - Fill in the details:
     - Network Name: `Ganache Local`
     - New RPC URL: `http://127.0.0.1:7545`
     - Chain ID: `1337`
     - Currency Symbol: `ETH`
   - Click "Save"

3. **Import a Ganache Account to MetaMask**:
   - In Ganache, click on the key icon next to any account to reveal its private key
   - In MetaMask, click on your account icon > "Import Account"
   - Paste the private key from Ganache
   - Click "Import"

### 8. Set Up the Smart Contract for Voting

Create a folder for your smart contracts:

```sh
mkdir -p contracts
```

#### Install Required Blockchain Development Tools

```sh
npm install --save-dev truffle @truffle/hdwallet-provider
```

#### Initialize Truffle Project

```sh
npx truffle init
```

#### Create the Voting Smart Contract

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

#### Create Truffle Configuration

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

#### Compile and Deploy Smart Contract

```sh
npx truffle compile
npx truffle migrate --reset
```

### 9. Integrate Web3.js into Your React Application

#### Install Web3.js and Ethers.js

```sh
npm install web3 ethers
```

#### Create a Blockchain Service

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

### 10. Start the Development Server

```sh
npm run dev
```

Your app should now be running at http://localhost:5173/ and connected to your Supabase database and Ganache local blockchain.

### 11. Optional: Deploy Your Application

For deployment, you can use services like:
- [Netlify](https://www.netlify.com/)
- [Vercel](https://vercel.com/)
- [GitHub Pages](https://pages.github.com/)

Simply connect your repository to these services and they will automatically build and deploy your application.

## Alternative Ways to Edit This Code

### Use Lovable

Simply visit the [Lovable Project](https://lovable.dev/projects/7ccee7af-6581-4dc8-ba6d-8852650d9279) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

### Use your preferred IDE

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

### Edit a file directly in GitHub

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

### Use GitHub Codespaces

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## Technologies Used

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS
- Supabase (for authentication and database)
- Web3.js and Ethers.js (for blockchain interaction)
- Truffle and Ganache (for smart contract development and testing)

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

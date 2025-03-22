
# BlockVote - Blockchain-based E-Voting System

BlockVote is a secure, transparent, and user-friendly e-voting platform built on blockchain technology. It provides an immutable record of all votes cast, ensuring the integrity of the electoral process.

## Project info

**URL**: https://lovable.dev/projects/7ccee7af-6581-4dc8-ba6d-8852650d9279

## Demo

Visit our [live demo](https://lovable.dev/projects/7ccee7af-6581-4dc8-ba6d-8852650d9279) to explore BlockVote's features.

## Quick Start Guide

Follow these steps to set up BlockVote on your local machine:

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or newer)
- [npm](https://www.npmjs.com/) (v7 or newer)
- [Git](https://git-scm.com/)
- [Ganache](https://trufflesuite.com/ganache/) (for local blockchain)
- [MetaMask](https://metamask.io/) browser extension

### 1. Clone the Repository

```sh
# Clone the repository
git clone <YOUR_GIT_URL>

# Navigate to the project directory
cd <YOUR_PROJECT_NAME>
```

### 2. Install Dependencies

```sh
# Install dependencies
npm install
```

### 3. Set Up Free Database with Supabase

BlockVote uses Supabase as a free and powerful database solution:

1. Create a free account at [Supabase](https://supabase.com/)
2. Create a new project
3. Note your Project URL and anon/public key
4. Create a `.env.local` file in your project root:

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

5. Set up the required tables by running the SQL commands found in our [Supabase Setup Guide](./docs/supabase-setup.md)

### 4. Set Up Blockchain with Ganache and MetaMask

#### A. Install and Configure Ganache

1. Download and install [Ganache](https://trufflesuite.com/ganache/)
2. Launch Ganache and create a new workspace
3. Configure the server to run on `HTTP://127.0.0.1:7545` (default port)

#### B. Connect MetaMask to Ganache

1. Install the [MetaMask extension](https://metamask.io/) for your browser
2. Open MetaMask and create a new wallet (or use an existing one)
3. Add a new network with these settings:
   - Network Name: `Ganache Local`
   - New RPC URL: `http://127.0.0.1:7545`
   - Chain ID: `1337`
   - Currency Symbol: `ETH`
4. Import a Ganache account to MetaMask:
   - In Ganache, click the key icon next to any account to reveal its private key
   - In MetaMask, click your account icon > "Import Account"
   - Paste the private key and click "Import"

#### C. Deploy the Voting Smart Contract

1. Install Truffle:
```sh
npm install -g truffle
```

2. Initialize a Truffle project in your BlockVote directory:
```sh
npx truffle init
```

3. Create the Voting smart contract (see [Blockchain Setup Guide](./docs/blockchain-setup.md) for the full contract code)

4. Compile and deploy the contract:
```sh
npx truffle compile
npx truffle migrate --reset
```

### 5. Start the Development Server

```sh
npm run dev
```

Your app should now be running at http://localhost:5173/

## Casting Votes with Blockchain

1. Navigate to the "Cast Vote" page
2. Connect your MetaMask wallet using the "Connect Wallet" button 
3. Select your preferred candidate
4. Confirm your vote in the verification dialog
5. Approve the transaction in the MetaMask popup
6. Wait for the blockchain transaction to be confirmed

Each vote is recorded as a transaction on the blockchain, ensuring transparency and immutability.

## Detailed Documentation

For more detailed information, please see our documentation in the [docs](./docs) directory:

- [Project Overview](./docs/project-overview.md)
- [Features](./docs/features.md)
- [Supabase Database Setup](./docs/supabase-setup.md)
- [Blockchain Setup](./docs/blockchain-setup.md)
- [Technologies](./docs/technologies.md)
- [Contributing](./docs/contributing.md)

## License

This project is licensed under the MIT License - see the LICENSE file for details.

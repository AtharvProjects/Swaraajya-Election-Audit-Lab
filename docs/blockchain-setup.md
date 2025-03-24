
# Blockchain Setup Guide

This guide will help you set up the blockchain integration for BlockVote using Ganache (local blockchain) and MetaMask.

## Prerequisites

- [Ganache](https://trufflesuite.com/ganache/) - A personal blockchain for Ethereum development
- [MetaMask](https://metamask.io/) - Browser extension wallet

## Step 1: Set up Ganache

1. Download and install Ganache from [trufflesuite.com/ganache](https://trufflesuite.com/ganache/)
2. Launch Ganache and select "Quickstart" to create a new blockchain workspace
3. Ganache will start a local blockchain on `http://127.0.0.1:7545` with 10 pre-funded accounts

![Ganache Interface](https://trufflesuite.com/img/docs/ganache/ganache-home.png)

## Step 2: Connect MetaMask to Ganache

1. Install the MetaMask extension for your browser if you haven't already
2. Open MetaMask and click on the network dropdown (usually says "Ethereum Mainnet")
3. Select "Add Network" and then "Add a network manually"
4. Fill in the following details:
   - Network Name: `Ganache`
   - New RPC URL: `http://127.0.0.1:7545` (the URL shown in Ganache)
   - Chain ID: `1337` (default for Ganache)
   - Currency Symbol: `ETH`
5. Click "Save"

## Step 3: Import a Ganache Account to MetaMask

1. In Ganache, click on the key icon next to any account to view its private key
2. Copy the private key
3. In MetaMask, click on your account icon (top-right) and select "Import Account"
4. Paste the private key and click "Import"
5. You should now have the Ganache account in MetaMask with 100 ETH

## Step 4: Update Contract Address in BlockVote

For demonstration purposes, BlockVote includes a mock contract address. For a real implementation:

1. Deploy your voting contract to Ganache (see advanced section below)
2. Update the contract address in `src/services/blockchainService.ts`:

```javascript
const VOTING_CONTRACT_ADDRESS = '0xYourDeployedContractAddress';
```

## Step 5: Test the Integration

1. Start the BlockVote application (`npm run dev`)
2. Log in as a voter
3. Attempt to cast a vote
4. MetaMask should prompt you to confirm the transaction
5. After confirming, the vote should be recorded

## Advanced: Deploying Your Own Voting Contract

For a complete implementation:

1. Install Truffle: `npm install -g truffle`
2. Create a new Truffle project: `truffle init`
3. Write your own voting contract in Solidity
4. Compile the contract: `truffle compile`
5. Deploy to Ganache: `truffle migrate`
6. Update the contract address and ABI in BlockVote

## Troubleshooting

- **MetaMask not connecting to Ganache**: Ensure Ganache is running and the RPC URL and Chain ID match
- **Transaction errors**: Check console logs for details. Ensure your contract has the correct functions and permissions
- **"Nonce too high" error**: Reset your MetaMask account (Settings > Advanced > Reset Account)
- **Slow transactions**: Ganache should process transactions instantly. If it's slow, restart Ganache

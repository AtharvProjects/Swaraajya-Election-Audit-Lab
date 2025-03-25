
# Blockchain Integration Setup Guide

This guide provides instructions on how to properly set up the blockchain integration for your voting application.

## Prerequisites

1. Install [MetaMask](https://metamask.io/download/) browser extension
2. Set up a compatible blockchain network (Ethereum, Polygon, or a local development blockchain)
3. Deploy the voting smart contract to your chosen network
4. Have some test ETH in your MetaMask wallet for gas fees

## Contract Implementation

The application is configured to work with a voting smart contract at address: `0xdc9cb6BD84A8BaA955651D2a7D44aDbeE7eA964f`

### Smart Contract Interface

The contract implements the following key functions:

- `vote(uint256 _candidateId)`: Casts a vote for a specific candidate
- `hasVoted(address _voter)`: Checks if an address has already voted
- `getTotalVotes()`: Returns the total number of votes cast
- `getCandidate(uint256 _candidateId)`: Returns details about a specific candidate

## Configuration Steps

1. **Connect to the correct network**:
   - Open MetaMask
   - Select the network where your contract is deployed
   - If using a custom network, add it using the RPC URL and Chain ID

2. **Test your connection**:
   - Ensure your MetaMask wallet is unlocked
   - Verify you have sufficient ETH for gas fees
   - Try a test transaction to confirm network connectivity

## Candidate ID Formatting

Important: The application handles candidate IDs in string format (e.g., "candidate-1"), but the blockchain contract expects numeric IDs (e.g., 1). The application automatically converts these formats, but keep this in mind when debugging.

## Troubleshooting

If MetaMask is not opening when voting:

1. Check that MetaMask is installed and logged in
2. Refresh the page and try again
3. Check the console for error messages
4. Ensure your browser allows popups from the application
5. Try a different browser if issues persist

## Extending the Integration

To extend the blockchain integration beyond voting:

1. Add new methods to the BlockchainService class in `src/services/blockchainService.ts`
2. Update smart contract functions as needed
3. Implement additional UI components for new blockchain interactions

## Development Notes

When testing locally:

- Consider using Ganache or Hardhat for a local blockchain
- Update the contract address to your locally deployed contract
- Use lower gas fees for testing purposes


import Web3 from 'web3';
import { AbiItem } from 'web3-utils';
import { showToast } from '@/utils/toastUtils';

// Mock ABI for demonstration - in a real app, you would import this from your compiled contract
const VOTING_ABI: AbiItem[] = [
  {
    "inputs": [{"name": "_candidateId", "type": "string"}],
    "name": "vote",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"name": "", "type": "address"}],
    "name": "voters",
    "outputs": [{"name": "", "type": "bool"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "totalVotes",
    "outputs": [{"name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  }
];

// This would be the address of your deployed contract on Ganache
// For testing, we're using a placeholder address
const VOTING_CONTRACT_ADDRESS = '0x0000000000000000000000000000000000000000';

class BlockchainService {
  private web3: Web3 | null = null;
  private contract: any = null;
  private initialized: boolean = false;

  constructor() {
    // Try to initialize right away if window.ethereum is available
    if (typeof window !== 'undefined') {
      this.init().catch(err => {
        console.warn('BlockchainService init failed:', err.message);
      });
    }
  }

  async init(): Promise<boolean> {
    if (this.initialized) return true;
    
    try {
      // Check if MetaMask is installed
      if (window.ethereum) {
        console.log('MetaMask detected, initializing Web3...');
        
        // Create a new web3 instance
        this.web3 = new Web3(window.ethereum);
        
        // Create contract instance
        this.contract = new this.web3.eth.Contract(
          VOTING_ABI,
          VOTING_CONTRACT_ADDRESS
        );
        
        this.initialized = true;
        console.log('BlockchainService initialized successfully');
        return true;
      } else {
        console.warn('MetaMask is not installed');
        showToast.warning(
          'MetaMask not detected', 
          'Please install MetaMask to use blockchain features'
        );
        return false;
      }
    } catch (error) {
      console.error('Failed to initialize BlockchainService:', error);
      return false;
    }
  }

  async requestAccount(): Promise<string | null> {
    if (!this.web3) {
      const initialized = await this.init();
      if (!initialized) return null;
    }
    
    try {
      console.log('Requesting account access from MetaMask...');
      // Request account access
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      console.log('MetaMask accounts:', accounts);
      return accounts[0];
    } catch (error) {
      console.error('User denied account access:', error);
      return null;
    }
  }

  async castVote(candidateId: string): Promise<string | null> {
    if (!this.web3 || !this.contract) {
      const initialized = await this.init();
      if (!initialized) {
        throw new Error('Blockchain service not initialized');
      }
    }
    
    try {
      const accounts = await this.web3!.eth.getAccounts();
      if (!accounts || accounts.length === 0) {
        const account = await this.requestAccount();
        if (!account) {
          throw new Error('No accounts available');
        }
      }
      
      // Get the active account
      const activeAccount = (await this.web3!.eth.getAccounts())[0];
      console.log('Active account for transaction:', activeAccount);
      
      // Send transaction to vote
      console.log(`Sending vote transaction for candidate ${candidateId}`);
      const result = await this.contract.methods.vote(candidateId).send({
        from: activeAccount,
        gas: 200000 // Gas limit
      });
      
      console.log('Vote transaction successful:', result);
      return result.transactionHash;
    } catch (error) {
      console.error('Error casting vote on blockchain:', error);
      throw error;
    }
  }

  async checkIfVoted(address: string): Promise<boolean> {
    if (!this.web3 || !this.contract) {
      const initialized = await this.init();
      if (!initialized) {
        throw new Error('Blockchain service not initialized');
      }
    }
    
    try {
      return await this.contract.methods.voters(address).call();
    } catch (error) {
      console.error('Error checking if voter has voted:', error);
      return false;
    }
  }

  async getTotalVotes(): Promise<number> {
    if (!this.web3 || !this.contract) {
      const initialized = await this.init();
      if (!initialized) {
        throw new Error('Blockchain service not initialized');
      }
    }
    
    try {
      const totalVotes = await this.contract.methods.totalVotes().call();
      return parseInt(totalVotes, 10);
    } catch (error) {
      console.error('Error getting total votes:', error);
      return 0;
    }
  }

  isInitialized(): boolean {
    return this.initialized;
  }
}

// Create and export a singleton instance
export const blockchainService = new BlockchainService();
export default blockchainService;


import { createContext, useContext, useState, ReactNode } from 'react';
import { castVoteInDb, fetchVotes } from '@/services/voteService';
import { Vote } from '@/types/votingTypes';
import { mapDbVoteToClient } from '@/utils/entityMappers';
import { showToast } from '@/utils/toastUtils';
import blockchainService from '@/services/blockchainService';

export interface VotesContextType {
  votes: Vote[];
  castVote: (voterId: string, candidateId: string) => Promise<void>;
  refreshVotes: () => Promise<void>;
  getVotesByParty: (candidates: Array<{id: string, partyId: string}>, parties: Array<{id: string}>) => Record<string, number>;
}

export const VotesContext = createContext<VotesContextType | undefined>(undefined);

export const VotesProvider = ({ children, onVoteCast }: { children: ReactNode, onVoteCast?: (voterId: string) => void }) => {
  const [votes, setVotes] = useState<Vote[]>([]);

  const refreshVotes = async () => {
    try {
      const votesData = await fetchVotes();
      setVotes(votesData.map(mapDbVoteToClient));
    } catch (error) {
      console.error('Error loading votes:', error);
      throw error;
    }
  };

  const castVote = async (voterId: string, candidateId: string) => {
    try {
      console.log('Attempting to cast vote with blockchain...');
      
      let transactionHash = null;
      
      try {
        if (!window.ethereum) {
          showToast.error(
            'MetaMask not detected', 
            'Please install MetaMask to cast your vote'
          );
          throw new Error('MetaMask not installed');
        }
        
        // Initialize blockchain service
        const initialized = await blockchainService.init();
        if (!initialized) {
          throw new Error('Failed to initialize blockchain service');
        }
        
        // This explicit request will trigger the MetaMask popup if not already connected
        console.log('Requesting MetaMask account access...');
        
        // Force the MetaMask popup to show with explicit params
        await window.ethereum.request({ 
          method: 'eth_requestAccounts',
          params: []
        });
        
        // Add delay to ensure MetaMask has time to process
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const account = await blockchainService.requestAccount();
        
        if (!account) {
          showToast.error(
            'Failed to connect wallet', 
            'Please make sure MetaMask is installed and unlocked'
          );
          throw new Error('MetaMask not connected');
        }
        
        console.log(`Casting vote on blockchain for candidate ${candidateId}`);
        
        // Ensure MetaMask is freshly connected before transaction with explicit params
        await window.ethereum.request({ 
          method: 'eth_requestAccounts',
          params: []
        });
        
        // Add delay to ensure MetaMask has time to process
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Cast vote on blockchain
        transactionHash = await blockchainService.castVote(candidateId);
        console.log('Vote cast on blockchain, transaction hash:', transactionHash);
        
        if (!transactionHash) {
          throw new Error('Failed to cast vote on blockchain');
        }
        
        showToast.success(
          'Blockchain transaction successful', 
          'Your vote has been recorded on the blockchain'
        );
      } catch (blockchainError: any) {
        console.error('Blockchain voting error:', blockchainError);
        
        if (blockchainError.message && blockchainError.message.includes('User denied')) {
          showToast.error(
            'Transaction rejected', 
            'You rejected the transaction in MetaMask'
          );
          throw blockchainError;
        }
        
        if (blockchainError.message && 
            (blockchainError.message.includes('MetaMask not installed') || 
             blockchainError.message.includes('MetaMask not connected'))) {
          throw blockchainError;
        }
        
        showToast.warning(
          'Blockchain voting unavailable', 
          'Falling back to database storage for your vote'
        );
        
        console.log('Continuing with database voting after blockchain error');
      }
      
      const hash = transactionHash || Math.random().toString(36).substring(2, 15);
      
      const newDbVote = await castVoteInDb(voterId, candidateId, hash);
      const newVote = mapDbVoteToClient(newDbVote);
      
      setVotes(prev => [...prev, newVote]);
      
      if (onVoteCast) {
        console.log(`Calling onVoteCast callback for voter ${voterId}`);
        await onVoteCast(voterId);
      }
      
      console.log(`Vote cast by ${voterId} for candidate ${candidateId}`);
    } catch (error) {
      console.error('Error casting vote:', error);
      showToast.error('Failed to cast vote', 'Please try again');
      throw error;
    }
  };

  const getVotesByParty = (candidates: Array<{id: string, partyId: string}>, parties: Array<{id: string}>) => {
    const votesByParty: Record<string, number> = {};
    
    parties.forEach(party => {
      votesByParty[party.id] = 0;
    });
    
    votes.forEach(vote => {
      const candidate = candidates.find(c => c.id === vote.candidateId);
      if (candidate) {
        votesByParty[candidate.partyId] = (votesByParty[candidate.partyId] || 0) + 1;
      }
    });
    
    return votesByParty;
  };

  const value: VotesContextType = {
    votes,
    castVote,
    refreshVotes,
    getVotesByParty
  };

  return (
    <VotesContext.Provider value={value}>
      {children}
    </VotesContext.Provider>
  );
};

export const useVotes = (): VotesContextType => {
  const context = useContext(VotesContext);
  if (context === undefined) {
    throw new Error('useVotes must be used within a VotesProvider');
  }
  return context;
};

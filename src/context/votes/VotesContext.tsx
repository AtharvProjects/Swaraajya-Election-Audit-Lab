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
      // Return void instead of votesData to match interface
    } catch (error) {
      console.error('Error loading votes:', error);
      throw error;
    }
  };

  // Vote operations
  const castVote = async (voterId: string, candidateId: string) => {
    try {
      console.log('Attempting to cast vote with blockchain...');
      
      // First try to cast the vote on the blockchain
      let transactionHash = null;
      
      try {
        // Check if MetaMask is installed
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
        
        console.log('Requesting MetaMask account access...');
        // This explicitly triggers the MetaMask popup
        const account = await blockchainService.requestAccount();
        
        if (!account) {
          showToast.error(
            'Failed to connect wallet', 
            'Please make sure MetaMask is installed and unlocked'
          );
          throw new Error('MetaMask not connected');
        }
        
        // Cast vote on blockchain
        console.log(`Casting vote on blockchain for candidate ${candidateId}`);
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
        
        // If user rejected transaction in MetaMask, stop the voting process
        if (blockchainError.message && blockchainError.message.includes('User denied')) {
          showToast.error(
            'Transaction rejected', 
            'You rejected the transaction in MetaMask'
          );
          throw blockchainError;
        }
        
        // If MetaMask is not installed or not connected
        if (blockchainError.message && 
            (blockchainError.message.includes('MetaMask not installed') || 
             blockchainError.message.includes('MetaMask not connected'))) {
          throw blockchainError;
        }
        
        // For other blockchain errors, show a warning but continue with database voting
        showToast.warning(
          'Blockchain voting unavailable', 
          'Falling back to database storage for your vote'
        );
        
        // Continue with database voting even if blockchain voting fails
        console.log('Continuing with database voting after blockchain error');
      }
      
      // Create a hash for the vote (use blockchain hash if available)
      const hash = transactionHash || Math.random().toString(36).substring(2, 15);
      
      const newDbVote = await castVoteInDb(voterId, candidateId, hash);
      const newVote = mapDbVoteToClient(newDbVote);
      
      // Update local state for votes
      setVotes(prev => [...prev, newVote]);
      
      // Notify parent about vote cast event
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
    
    // Initialize with all parties set to 0 votes
    parties.forEach(party => {
      votesByParty[party.id] = 0;
    });
    
    // Count votes by party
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

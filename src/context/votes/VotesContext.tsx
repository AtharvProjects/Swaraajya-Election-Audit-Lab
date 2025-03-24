
import { createContext, useContext, useState, ReactNode } from 'react';
import { castVoteInDb, fetchVotes } from '@/services/databaseService';
import { Vote } from '@/types/votingTypes';
import { mapDbVoteToClient } from '@/utils/entityMappers';
import { showToast } from '@/utils/toastUtils';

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
      // Create a hash for the vote (in a real app, this would be a blockchain transaction)
      const hash = Math.random().toString(36).substring(2, 15);
      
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
      showToast.error('Failed to cast vote', 'Database operation failed');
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

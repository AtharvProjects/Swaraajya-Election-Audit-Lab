
import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  fetchParties, addPartyToDb, updatePartyInDb, deletePartyFromDb,
  fetchCandidates, addCandidateToDb, updateCandidateInDb, deleteCandidateFromDb,
  fetchVoters, addVoterToDb, updateVoterInDb, deleteVoterFromDb,
  castVoteInDb, fetchVotes
} from '@/services/databaseService';
import { Party as DbParty, Candidate as DbCandidate, Voter as DbVoter, Vote as DbVote } from '@/lib/supabase';
import { showToast } from '@/utils/toastUtils';

// Client-side types for our application
interface Party {
  id: string;
  name: string;
  symbol: string;
}

interface Candidate {
  id: string;
  name: string;
  partyId: string;
  imageUrl: string;
}

interface Voter {
  id: string;
  name: string;
  email: string;
  aadhaarNumber: string;
  hasVoted: boolean;
}

interface Vote {
  id: string;
  voterId: string;
  candidateId: string;
  timestamp: string;
}

// Helper functions to map between DB and client models
const mapDbPartyToClient = (dbParty: DbParty): Party => ({
  id: dbParty.id,
  name: dbParty.name,
  symbol: dbParty.symbol
});

const mapClientPartyToDb = (party: Omit<Party, 'id'>): Omit<DbParty, 'id'> => ({
  name: party.name,
  symbol: party.symbol
});

const mapDbCandidateToClient = (dbCandidate: DbCandidate): Candidate => ({
  id: dbCandidate.id,
  name: dbCandidate.name,
  partyId: dbCandidate.party_id,
  imageUrl: dbCandidate.image_url
});

const mapClientCandidateToDb = (candidate: Omit<Candidate, 'id'>): Omit<DbCandidate, 'id'> => ({
  name: candidate.name,
  party_id: candidate.partyId,
  image_url: candidate.imageUrl
});

const mapDbVoterToClient = (dbVoter: DbVoter): Voter => ({
  id: dbVoter.id,
  name: dbVoter.name,
  email: dbVoter.email,
  aadhaarNumber: dbVoter.aadhaar_number,
  hasVoted: dbVoter.has_voted
});

const mapClientVoterToDb = (voter: Omit<Voter, 'id' | 'hasVoted'>): Omit<DbVoter, 'id' | 'has_voted'> => ({
  name: voter.name,
  email: voter.email,
  aadhaar_number: voter.aadhaarNumber
});

const mapDbVoteToClient = (dbVote: DbVote): Vote => ({
  id: dbVote.id,
  voterId: dbVote.voter_id,
  candidateId: dbVote.candidate_id,
  timestamp: dbVote.timestamp
});

interface VotingContextType {
  parties: Party[];
  candidates: Candidate[];
  voters: Voter[];
  votes: Vote[];
  loading: boolean;
  addParty: (party: Omit<Party, 'id'>) => Promise<void>;
  updateParty: (party: Party) => Promise<void>;
  deleteParty: (id: string) => Promise<void>;
  addCandidate: (candidate: Omit<Candidate, 'id'>) => Promise<void>;
  updateCandidate: (candidate: Candidate) => Promise<void>;
  deleteCandidate: (id: string) => Promise<void>;
  addVoter: (voter: Omit<Voter, 'id' | 'hasVoted'>) => Promise<void>;
  updateVoter: (voter: Voter) => Promise<void>;
  deleteVoter: (id: string) => Promise<void>;
  castVote: (voterId: string, candidateId: string) => Promise<void>;
  getPartyById: (id: string) => Party | undefined;
  getCandidateById: (id: string) => Candidate | undefined;
  getVoterById: (id: string) => Voter | undefined;
  getVotesByParty: () => Record<string, number>;
  refreshData: () => Promise<void>;
}

const VotingContext = createContext<VotingContextType | undefined>(undefined);

export const VotingProvider = ({ children }: { children: ReactNode }) => {
  const [parties, setParties] = useState<Party[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [voters, setVoters] = useState<Voter[]>([]);
  const [votes, setVotes] = useState<Vote[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshData = async () => {
    setLoading(true);
    try {
      const [partiesData, candidatesData, votersData, votesData] = await Promise.all([
        fetchParties(),
        fetchCandidates(),
        fetchVoters(),
        fetchVotes()
      ]);
      
      setParties(partiesData.map(mapDbPartyToClient));
      setCandidates(candidatesData.map(mapDbCandidateToClient));
      setVoters(votersData.map(mapDbVoterToClient));
      setVotes(votesData.map(mapDbVoteToClient));
    } catch (error) {
      console.error('Error loading data:', error);
      showToast.error('Failed to load data from database', 'Please make sure you have set up Supabase correctly');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  // Party operations
  const addParty = async (party: Omit<Party, 'id'>) => {
    try {
      const newDbParty = await addPartyToDb(mapClientPartyToDb(party));
      const newParty = mapDbPartyToClient(newDbParty);
      setParties(prev => [...prev, newParty]);
    } catch (error) {
      console.error('Error adding party:', error);
      showToast.error('Failed to add party', 'Database operation failed');
      throw error;
    }
  };

  const updateParty = async (party: Party) => {
    try {
      const updatedDbParty = await updatePartyInDb({
        id: party.id,
        name: party.name,
        symbol: party.symbol
      });
      const updatedParty = mapDbPartyToClient(updatedDbParty);
      setParties(prev => prev.map(p => p.id === updatedParty.id ? updatedParty : p));
    } catch (error) {
      console.error('Error updating party:', error);
      showToast.error('Failed to update party', 'Database operation failed');
      throw error;
    }
  };

  const deleteParty = async (id: string) => {
    try {
      await deletePartyFromDb(id);
      setParties(prev => prev.filter(p => p.id !== id));
    } catch (error) {
      console.error('Error deleting party:', error);
      showToast.error('Failed to delete party', 'Database operation failed');
      throw error;
    }
  };

  // Candidate operations
  const addCandidate = async (candidate: Omit<Candidate, 'id'>) => {
    try {
      const newDbCandidate = await addCandidateToDb(mapClientCandidateToDb(candidate));
      const newCandidate = mapDbCandidateToClient(newDbCandidate);
      setCandidates(prev => [...prev, newCandidate]);
    } catch (error) {
      console.error('Error adding candidate:', error);
      showToast.error('Failed to add candidate', 'Database operation failed');
      throw error;
    }
  };

  const updateCandidate = async (candidate: Candidate) => {
    try {
      const updatedDbCandidate = await updateCandidateInDb({
        id: candidate.id,
        name: candidate.name,
        party_id: candidate.partyId,
        image_url: candidate.imageUrl
      });
      const updatedCandidate = mapDbCandidateToClient(updatedDbCandidate);
      setCandidates(prev => prev.map(c => c.id === updatedCandidate.id ? updatedCandidate : c));
    } catch (error) {
      console.error('Error updating candidate:', error);
      showToast.error('Failed to update candidate', 'Database operation failed');
      throw error;
    }
  };

  const deleteCandidate = async (id: string) => {
    try {
      await deleteCandidateFromDb(id);
      setCandidates(prev => prev.filter(c => c.id !== id));
    } catch (error) {
      console.error('Error deleting candidate:', error);
      showToast.error('Failed to delete candidate', 'Database operation failed');
      throw error;
    }
  };

  // Voter operations
  const addVoter = async (voter: Omit<Voter, 'id' | 'hasVoted'>) => {
    try {
      const newDbVoter = await addVoterToDb(mapClientVoterToDb(voter));
      const newVoter = mapDbVoterToClient(newDbVoter);
      setVoters(prev => [...prev, newVoter]);
    } catch (error) {
      console.error('Error adding voter:', error);
      showToast.error('Failed to add voter', 'Database operation failed');
      throw error;
    }
  };

  const updateVoter = async (voter: Voter) => {
    try {
      const updatedDbVoter = await updateVoterInDb({
        id: voter.id,
        name: voter.name,
        email: voter.email,
        aadhaar_number: voter.aadhaarNumber,
        has_voted: voter.hasVoted
      });
      const updatedVoter = mapDbVoterToClient(updatedDbVoter);
      setVoters(prev => prev.map(v => v.id === updatedVoter.id ? updatedVoter : v));
    } catch (error) {
      console.error('Error updating voter:', error);
      showToast.error('Failed to update voter', 'Database operation failed');
      throw error;
    }
  };

  const deleteVoter = async (id: string) => {
    try {
      await deleteVoterFromDb(id);
      setVoters(prev => prev.filter(v => v.id !== id));
    } catch (error) {
      console.error('Error deleting voter:', error);
      showToast.error('Failed to delete voter', 'Database operation failed');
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
      
      // Update local state
      setVotes(prev => [...prev, newVote]);
      setVoters(prev => prev.map(voter => 
        voter.id === voterId ? { ...voter, hasVoted: true } : voter
      ));
    } catch (error) {
      console.error('Error casting vote:', error);
      showToast.error('Failed to cast vote', 'Database operation failed');
      throw error;
    }
  };

  // Helper methods
  const getPartyById = (id: string) => {
    return parties.find(party => party.id === id);
  };

  const getCandidateById = (id: string) => {
    return candidates.find(candidate => candidate.id === id);
  };

  const getVoterById = (id: string) => {
    return voters.find(voter => voter.id === id);
  };

  const getVotesByParty = () => {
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

  const value = {
    parties,
    candidates,
    voters,
    votes,
    loading,
    addParty,
    updateParty,
    deleteParty,
    addCandidate,
    updateCandidate,
    deleteCandidate,
    addVoter,
    updateVoter,
    deleteVoter,
    castVote,
    getPartyById,
    getCandidateById,
    getVoterById,
    getVotesByParty,
    refreshData
  };

  return (
    <VotingContext.Provider value={value}>
      {children}
    </VotingContext.Provider>
  );
};

export const useVoting = () => {
  const context = useContext(VotingContext);
  if (context === undefined) {
    throw new Error('useVoting must be used within a VotingProvider');
  }
  return context;
};

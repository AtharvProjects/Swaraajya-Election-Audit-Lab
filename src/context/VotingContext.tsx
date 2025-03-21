
import { createContext, useContext, useState, ReactNode } from 'react';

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
  aadhaarNumber: string; // Added Aadhaar number field
  hasVoted: boolean;
}

interface Vote {
  id: string;
  voterId: string;
  candidateId: string;
  timestamp: string;
}

interface VotingContextType {
  parties: Party[];
  candidates: Candidate[];
  voters: Voter[];
  votes: Vote[];
  addParty: (party: Omit<Party, 'id'>) => void;
  updateParty: (party: Party) => void;
  deleteParty: (id: string) => void;
  addCandidate: (candidate: Omit<Candidate, 'id'>) => void;
  updateCandidate: (candidate: Candidate) => void;
  deleteCandidate: (id: string) => void;
  addVoter: (voter: Omit<Voter, 'id' | 'hasVoted'>) => void;
  updateVoter: (voter: Voter) => void;
  deleteVoter: (id: string) => void;
  castVote: (voterId: string, candidateId: string) => void;
  getPartyById: (id: string) => Party | undefined;
  getCandidateById: (id: string) => Candidate | undefined;
  getVoterById: (id: string) => Voter | undefined;
  getVotesByParty: () => Record<string, number>;
}

const VotingContext = createContext<VotingContextType | undefined>(undefined);

// Sample data
const initialParties: Party[] = [
  { id: '1', name: 'Democratic Party', symbol: '🔵' },
  { id: '2', name: 'Republican Party', symbol: '🔴' },
  { id: '3', name: 'Green Party', symbol: '🟢' },
];

const initialCandidates: Candidate[] = [
  { id: '1', name: 'John Smith', partyId: '1', imageUrl: 'https://i.pravatar.cc/150?img=1' },
  { id: '2', name: 'Jane Doe', partyId: '2', imageUrl: 'https://i.pravatar.cc/150?img=5' },
  { id: '3', name: 'Alex Johnson', partyId: '3', imageUrl: 'https://i.pravatar.cc/150?img=3' },
];

const initialVoters: Voter[] = [
  { id: '1', name: 'Voter 1', email: 'voter1@example.com', aadhaarNumber: '123456789012', hasVoted: false },
  { id: '2', name: 'Voter 2', email: 'voter2@example.com', aadhaarNumber: '987654321098', hasVoted: true },
];

const initialVotes: Vote[] = [
  { id: '1', voterId: '2', candidateId: '1', timestamp: new Date().toISOString() },
];

export const VotingProvider = ({ children }: { children: ReactNode }) => {
  const [parties, setParties] = useState<Party[]>(initialParties);
  const [candidates, setCandidates] = useState<Candidate[]>(initialCandidates);
  const [voters, setVoters] = useState<Voter[]>(initialVoters);
  const [votes, setVotes] = useState<Vote[]>(initialVotes);

  const addParty = (party: Omit<Party, 'id'>) => {
    const newParty = { ...party, id: Date.now().toString() };
    setParties([...parties, newParty]);
  };

  const updateParty = (party: Party) => {
    setParties(parties.map(p => p.id === party.id ? party : p));
  };

  const deleteParty = (id: string) => {
    setParties(parties.filter(p => p.id !== id));
  };

  const addCandidate = (candidate: Omit<Candidate, 'id'>) => {
    const newCandidate = { ...candidate, id: Date.now().toString() };
    setCandidates([...candidates, newCandidate]);
  };

  const updateCandidate = (candidate: Candidate) => {
    setCandidates(candidates.map(c => c.id === candidate.id ? candidate : c));
  };

  const deleteCandidate = (id: string) => {
    setCandidates(candidates.filter(c => c.id !== id));
  };

  const addVoter = (voter: Omit<Voter, 'id' | 'hasVoted'>) => {
    const newVoter = { ...voter, id: Date.now().toString(), hasVoted: false };
    setVoters([...voters, newVoter]);
  };

  const updateVoter = (voter: Voter) => {
    setVoters(voters.map(v => v.id === voter.id ? voter : v));
  };

  const deleteVoter = (id: string) => {
    setVoters(voters.filter(v => v.id !== id));
  };

  const castVote = (voterId: string, candidateId: string) => {
    // Create a new vote
    const newVote = {
      id: Date.now().toString(),
      voterId,
      candidateId,
      timestamp: new Date().toISOString(),
    };
    
    // Update the voter's hasVoted status
    setVoters(voters.map(voter => 
      voter.id === voterId ? { ...voter, hasVoted: true } : voter
    ));
    
    // Add the vote
    setVotes([...votes, newVote]);
  };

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

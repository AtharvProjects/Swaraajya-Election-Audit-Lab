
import { supabase, Party, Candidate, Voter, Vote } from '@/lib/supabase';

// Party services
export const fetchParties = async (): Promise<Party[]> => {
  const { data, error } = await supabase
    .from('parties')
    .select('*')
    .order('name');

  if (error) {
    console.error('Error fetching parties:', error);
    throw error;
  }

  return data || [];
};

export const addPartyToDb = async (party: Omit<Party, 'id'>): Promise<Party> => {
  const { data, error } = await supabase
    .from('parties')
    .insert([party])
    .select()
    .single();

  if (error) {
    console.error('Error adding party:', error);
    throw error;
  }

  return data;
};

export const updatePartyInDb = async (party: Party): Promise<Party> => {
  const { data, error } = await supabase
    .from('parties')
    .update({ name: party.name, symbol: party.symbol })
    .eq('id', party.id)
    .select()
    .single();

  if (error) {
    console.error('Error updating party:', error);
    throw error;
  }

  return data;
};

export const deletePartyFromDb = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('parties')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting party:', error);
    throw error;
  }
};

// Candidate services
export const fetchCandidates = async (): Promise<Candidate[]> => {
  const { data, error } = await supabase
    .from('candidates')
    .select('*')
    .order('name');

  if (error) {
    console.error('Error fetching candidates:', error);
    throw error;
  }

  return data || [];
};

export const addCandidateToDb = async (candidate: Omit<Candidate, 'id'>): Promise<Candidate> => {
  const { data, error } = await supabase
    .from('candidates')
    .insert([{
      name: candidate.name,
      party_id: candidate.party_id,
      image_url: candidate.image_url
    }])
    .select()
    .single();

  if (error) {
    console.error('Error adding candidate:', error);
    throw error;
  }

  return data;
};

export const updateCandidateInDb = async (candidate: Candidate): Promise<Candidate> => {
  const { data, error } = await supabase
    .from('candidates')
    .update({
      name: candidate.name,
      party_id: candidate.party_id,
      image_url: candidate.image_url
    })
    .eq('id', candidate.id)
    .select()
    .single();

  if (error) {
    console.error('Error updating candidate:', error);
    throw error;
  }

  return data;
};

export const deleteCandidateFromDb = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('candidates')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting candidate:', error);
    throw error;
  }
};

// Voter services
export const fetchVoters = async (): Promise<Voter[]> => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .order('name');

  if (error) {
    console.error('Error fetching voters:', error);
    throw error;
  }

  return data || [];
};

export const addVoterToDb = async (voter: Omit<Voter, 'id' | 'has_voted'>): Promise<Voter> => {
  const { data, error } = await supabase
    .from('users')
    .insert([{
      name: voter.name,
      email: voter.email,
      aadhaar_number: voter.aadhaar_number,
      has_voted: false,
      role: 'voter'
    }])
    .select()
    .single();

  if (error) {
    console.error('Error adding voter:', error);
    throw error;
  }

  return data;
};

export const updateVoterInDb = async (voter: Voter): Promise<Voter> => {
  const { data, error } = await supabase
    .from('users')
    .update({
      name: voter.name,
      email: voter.email,
      aadhaar_number: voter.aadhaar_number,
      has_voted: voter.has_voted
    })
    .eq('id', voter.id)
    .select()
    .single();

  if (error) {
    console.error('Error updating voter:', error);
    throw error;
  }

  return data;
};

export const deleteVoterFromDb = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('users')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting voter:', error);
    throw error;
  }
};

export const castVoteInDb = async (voterId: string, candidateId: string, hash: string): Promise<Vote> => {
  // First update voter's status
  const { error: voterError } = await supabase
    .from('users')
    .update({ has_voted: true })
    .eq('id', voterId);

  if (voterError) {
    console.error('Error updating voter status:', voterError);
    throw voterError;
  }

  // Then record the vote
  const { data, error } = await supabase
    .from('votes')
    .insert([{
      voter_id: voterId,
      candidate_id: candidateId,
      hash: hash,
      timestamp: new Date().toISOString()
    }])
    .select()
    .single();

  if (error) {
    console.error('Error casting vote:', error);
    throw error;
  }

  return data;
};

export const fetchVotes = async (): Promise<Vote[]> => {
  const { data, error } = await supabase
    .from('votes')
    .select('*');

  if (error) {
    console.error('Error fetching votes:', error);
    throw error;
  }

  return data || [];
};

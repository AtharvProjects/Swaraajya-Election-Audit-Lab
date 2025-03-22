
import { supabase, Party, Candidate, Voter, Vote } from '@/lib/supabase';
import { showToast } from '@/utils/toastUtils';

// Party services
export const fetchParties = async (): Promise<Party[]> => {
  console.log('Fetching parties...');
  try {
    const { data, error } = await supabase
      .from('parties')
      .select('*')
      .order('name');

    if (error) {
      console.error('Error fetching parties:', error);
      throw error;
    }

    console.log('Fetched parties:', data);
    return data || [];
  } catch (error) {
    console.error('Exception fetching parties:', error);
    throw error;
  }
};

export const addPartyToDb = async (party: Omit<Party, 'id'>): Promise<Party> => {
  console.log('Adding party to DB:', party);
  try {
    const { data, error } = await supabase
      .from('parties')
      .insert([party])
      .select()
      .single();

    if (error) {
      console.error('Error adding party:', error);
      throw error;
    }

    console.log('Added party successfully:', data);
    return data;
  } catch (error) {
    console.error('Exception adding party:', error);
    throw error;
  }
};

export const updatePartyInDb = async (party: Party): Promise<Party> => {
  console.log('Updating party in DB:', party);
  try {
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

    console.log('Updated party successfully:', data);
    return data;
  } catch (error) {
    console.error('Exception updating party:', error);
    throw error;
  }
};

export const deletePartyFromDb = async (id: string): Promise<void> => {
  console.log('Deleting party from DB:', id);
  try {
    const { error } = await supabase
      .from('parties')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting party:', error);
      throw error;
    }

    console.log('Deleted party successfully');
  } catch (error) {
    console.error('Exception deleting party:', error);
    throw error;
  }
};

// Candidate services
export const fetchCandidates = async (): Promise<Candidate[]> => {
  console.log('Fetching candidates...');
  try {
    const { data, error } = await supabase
      .from('candidates')
      .select('*')
      .order('name');

    if (error) {
      console.error('Error fetching candidates:', error);
      throw error;
    }

    console.log('Fetched candidates:', data);
    return data || [];
  } catch (error) {
    console.error('Exception fetching candidates:', error);
    throw error;
  }
};

export const addCandidateToDb = async (candidate: Omit<Candidate, 'id'>): Promise<Candidate> => {
  console.log('Adding candidate to DB:', candidate);
  try {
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

    console.log('Added candidate successfully:', data);
    return data;
  } catch (error) {
    console.error('Exception adding candidate:', error);
    throw error;
  }
};

export const updateCandidateInDb = async (candidate: Candidate): Promise<Candidate> => {
  console.log('Updating candidate in DB:', candidate);
  try {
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

    console.log('Updated candidate successfully:', data);
    return data;
  } catch (error) {
    console.error('Exception updating candidate:', error);
    throw error;
  }
};

export const deleteCandidateFromDb = async (id: string): Promise<void> => {
  console.log('Deleting candidate from DB:', id);
  try {
    const { error } = await supabase
      .from('candidates')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting candidate:', error);
      throw error;
    }

    console.log('Deleted candidate successfully');
  } catch (error) {
    console.error('Exception deleting candidate:', error);
    throw error;
  }
};

// Voter services
export const fetchVoters = async (): Promise<Voter[]> => {
  console.log('Fetching voters...');
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('name');

    if (error) {
      console.error('Error fetching voters:', error);
      throw error;
    }

    console.log('Fetched voters:', data);
    return data || [];
  } catch (error) {
    console.error('Exception fetching voters:', error);
    throw error;
  }
};

export const addVoterToDb = async (voter: Omit<Voter, 'id' | 'has_voted'>): Promise<Voter> => {
  console.log('Adding voter to DB:', voter);
  try {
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

    console.log('Added voter successfully:', data);
    return data;
  } catch (error) {
    console.error('Exception adding voter:', error);
    throw error;
  }
};

export const updateVoterInDb = async (voter: Voter): Promise<Voter> => {
  console.log('Updating voter in DB:', voter);
  try {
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

    console.log('Updated voter successfully:', data);
    return data;
  } catch (error) {
    console.error('Exception updating voter:', error);
    throw error;
  }
};

export const deleteVoterFromDb = async (id: string): Promise<void> => {
  console.log('Deleting voter from DB:', id);
  try {
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting voter:', error);
      throw error;
    }

    console.log('Deleted voter successfully');
  } catch (error) {
    console.error('Exception deleting voter:', error);
    throw error;
  }
};

export const castVoteInDb = async (voterId: string, candidateId: string, hash: string): Promise<Vote> => {
  console.log('Casting vote in DB:', { voterId, candidateId, hash });
  try {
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

    console.log('Vote cast successfully:', data);
    return data;
  } catch (error) {
    console.error('Exception casting vote:', error);
    throw error;
  }
};

export const fetchVotes = async (): Promise<Vote[]> => {
  console.log('Fetching votes...');
  try {
    const { data, error } = await supabase
      .from('votes')
      .select('*');

    if (error) {
      console.error('Error fetching votes:', error);
      throw error;
    }

    console.log('Fetched votes:', data);
    return data || [];
  } catch (error) {
    console.error('Exception fetching votes:', error);
    throw error;
  }
};
